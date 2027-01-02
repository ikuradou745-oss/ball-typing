const SERVER_TIMESTAMP_SENTINEL = Object.freeze({ __firestoreServerTimestamp: true });

export function serverTimestamp() {
  return SERVER_TIMESTAMP_SENTINEL;
}

export function isServerTimestamp(val) {
  return Boolean(val && typeof val === 'object' && val.__firestoreServerTimestamp === true);
}

export function toFirestoreValue(val) {
  if (val === null || val === undefined) {
    return { nullValue: null };
  }
  if (typeof val === 'boolean') {
    return { booleanValue: val };
  }
  if (typeof val === 'number') {
    if (!Number.isFinite(val)) {
      return { nullValue: null };
    }
    if (Number.isInteger(val)) {
      return { integerValue: String(val) };
    }
    return { doubleValue: val };
  }
  if (typeof val === 'string') {
    return { stringValue: val };
  }
  if (val instanceof Date) {
    return { timestampValue: val.toISOString() };
  }
  if (Array.isArray(val)) {
    return {
      arrayValue: {
        values: val.map((item) => toFirestoreValue(item)),
      },
    };
  }
  if (typeof val === 'object') {
    const fields = {};
    for (const [k, v] of Object.entries(val)) {
      if (v !== undefined && !isServerTimestamp(v)) {
        fields[k] = toFirestoreValue(v);
      }
    }
    return { mapValue: { fields } };
  }
  return { stringValue: String(val) };
}

export function fromFirestoreValue(val) {
  if (!val || typeof val !== 'object') return null;
  if ('nullValue' in val) return null;
  if ('booleanValue' in val) return Boolean(val.booleanValue);
  if ('integerValue' in val) return Number(val.integerValue);
  if ('doubleValue' in val) return Number(val.doubleValue);
  if ('timestampValue' in val) return String(val.timestampValue || '');
  if ('stringValue' in val) return String(val.stringValue || '');
  if ('bytesValue' in val) return val.bytesValue;
  if ('referenceValue' in val) return val.referenceValue;
  if ('geoPointValue' in val) return val.geoPointValue;
  if ('arrayValue' in val) {
    const arr = Array.isArray(val.arrayValue?.values) ? val.arrayValue.values : [];
    return arr.map((item) => fromFirestoreValue(item));
  }
  if ('mapValue' in val) {
    const rawFields = val.mapValue?.fields;
    const out = {};
    if (rawFields && typeof rawFields === 'object') {
      for (const [k, v] of Object.entries(rawFields)) {
        out[k] = fromFirestoreValue(v);
      }
    }
    return out;
  }
  return null;
}

export function fromFirestoreDocument(docObj) {
  if (!docObj || typeof docObj !== 'object' || typeof docObj.name !== 'string') {
    return null;
  }
  const parts = docObj.name.split('/');
  const id = parts[parts.length - 1] || '';
  const data = {};
  const fields = docObj.fields;
  if (fields && typeof fields === 'object') {
    for (const [k, v] of Object.entries(fields)) {
      data[k] = fromFirestoreValue(v);
    }
  }
  return { id, data };
}

function splitTopLevelFieldsAndTransforms(data) {
  const fields = {};
  const updateTransforms = [];
  if (!data || typeof data !== 'object') {
    return { fields, updateTransforms };
  }
  for (const [key, val] of Object.entries(data)) {
    if (val === undefined) continue;
    if (isServerTimestamp(val)) {
      updateTransforms.push({
        fieldPath: key,
        setToServerValue: 'REQUEST_TIME',
      });
      continue;
    }
    fields[key] = toFirestoreValue(val);
  }
  return { fields, updateTransforms };
}

export const FIRESTORE_QUOTA_COOLDOWN_MS = 10 * 60 * 1000;

export function isQuotaExceededError(err) {
  if (!err) return false;
  if (err.isQuotaExceeded === true) return true;
  if (Number(err.status) === 429) return true;
  const code = String(err.code || '').toUpperCase();
  if (code === 'RESOURCE_EXHAUSTED') return true;
  const msg = String(err.message || '');
  return /quota|resource_exhausted/i.test(msg);
}

function buildRestError(status, payload, fallbackText) {
  const apiErr = Array.isArray(payload) ? payload[0]?.error : payload?.error;
  const message =
    apiErr?.message ||
    fallbackText ||
    `Firestore REST request failed with HTTP ${status}`;
  const err = new Error(message);
  err.status = status;
  if (apiErr?.status) {
    err.code = apiErr.status;
  }
  if (isQuotaExceededError(err)) {
    err.isQuotaExceeded = true;
  }
  return err;
}

export function createFirestoreRestClient({
  projectId,
  databaseId = '(default)',
  apiKey = '',
  fetchImpl = globalThis.fetch,
  timeoutMs = 6000,
  quotaCooldownMs = FIRESTORE_QUOTA_COOLDOWN_MS,
} = {}) {
  if (!projectId) {
    throw new Error('Firestore projectId is required');
  }
  if (typeof fetchImpl !== 'function') {
    throw new Error('fetch implementation is required');
  }

  const dbName = databaseId || '(default)';
  const docPrefix = `projects/${projectId}/databases/${dbName}/documents`;
  const baseUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    projectId
  )}/databases/${encodeURIComponent(dbName)}/documents`;
  const keyQuery = apiKey ? `?key=${encodeURIComponent(apiKey)}` : '';
  let quotaPausedUntilMs = 0;

  function isQuotaPaused(nowMs = Date.now()) {
    return quotaPausedUntilMs > nowMs;
  }

  function getQuotaCooldownRemainingMs(nowMs = Date.now()) {
    return Math.max(0, quotaPausedUntilMs - nowMs);
  }

  function tripQuotaPause(nowMs = Date.now()) {
    quotaPausedUntilMs = Math.max(quotaPausedUntilMs, nowMs + quotaCooldownMs);
  }

  function clearQuotaPause() {
    quotaPausedUntilMs = 0;
  }

  async function postJson(endpointSuffix, body) {
    if (isQuotaPaused()) {
      const pausedErr = new Error('Firestore quota cooldown active');
      pausedErr.status = 429;
      pausedErr.code = 'RESOURCE_EXHAUSTED';
      pausedErr.isQuotaExceeded = true;
      throw pausedErr;
    }
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer =
      controller && timeoutMs > 0
        ? setTimeout(() => controller.abort(new Error('Firestore REST timeout')), timeoutMs)
        : null;
    try {
      const resp = await fetchImpl(`${baseUrl}${endpointSuffix}${keyQuery}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
        ...(controller ? { signal: controller.signal } : {}),
      });
      const text = await resp.text();
      let json = null;
      try {
        json = text ? JSON.parse(text) : null;
      } catch {
        json = null;
      }
      if (!resp.ok) {
        const restErr = buildRestError(resp.status, json, text);
        if (restErr.isQuotaExceeded) {
          tripQuotaPause();
        }
        throw restErr;
      }
      return json;
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  function buildSetWrite(collectionId, docId, data) {
    const { fields, updateTransforms } = splitTopLevelFieldsAndTransforms(data);
    const write = {
      update: {
        name: `${docPrefix}/${collectionId}/${docId}`,
        fields,
      },
    };
    if (updateTransforms.length > 0) {
      write.updateTransforms = updateTransforms;
    }
    return write;
  }

  function buildUpdateWrite(collectionId, docId, data) {
    const { fields, updateTransforms } = splitTopLevelFieldsAndTransforms(data);
    const fieldPaths = Object.keys(fields);
    const write = {
      update: {
        name: `${docPrefix}/${collectionId}/${docId}`,
        fields,
      },
      updateMask: {
        fieldPaths,
      },
      currentDocument: {
        exists: true,
      },
    };
    if (updateTransforms.length > 0) {
      write.updateTransforms = updateTransforms;
    }
    return write;
  }

  async function commitWrites(writes) {
    if (!Array.isArray(writes) || writes.length === 0) {
      return { writeResults: [] };
    }
    return postJson(':commit', { writes });
  }

  async function getDoc(collectionId, docId) {
    if (isQuotaPaused()) {
      const pausedErr = new Error('Firestore quota cooldown active');
      pausedErr.status = 429;
      pausedErr.code = 'RESOURCE_EXHAUSTED';
      pausedErr.isQuotaExceeded = true;
      throw pausedErr;
    }
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timer =
      controller && timeoutMs > 0
        ? setTimeout(() => controller.abort(new Error('Firestore REST timeout')), timeoutMs)
        : null;
    try {
      const url = `${baseUrl}/${encodeURIComponent(collectionId)}/${encodeURIComponent(docId)}${keyQuery}`;
      const resp = await fetchImpl(url, {
        method: 'GET',
        ...(controller ? { signal: controller.signal } : {}),
      });
      if (resp.status === 404) {
        return { exists: false, id: docId, data: null };
      }
      const text = await resp.text();
      let json = null;
      try {
        json = text ? JSON.parse(text) : null;
      } catch {
        json = null;
      }
      if (!resp.ok) {
        const restErr = buildRestError(resp.status, json, text);
        if (restErr.isQuotaExceeded) {
          tripQuotaPause();
        }
        throw restErr;
      }
      const parsed = fromFirestoreDocument(json);
      return parsed ? { exists: true, id: parsed.id, data: parsed.data } : { exists: false, id: docId, data: null };
    } finally {
      if (timer) clearTimeout(timer);
    }
  }

  async function setDoc(collectionId, docId, data) {
    return commitWrites([buildSetWrite(collectionId, docId, data)]);
  }

  async function updateDoc(collectionId, docId, data) {
    return commitWrites([buildUpdateWrite(collectionId, docId, data)]);
  }

  async function queryEq(collectionId, fieldPath, value, options = {}) {
    const structuredQuery = {
      from: [{ collectionId }],
      where: {
        fieldFilter: {
          field: { fieldPath },
          op: 'EQUAL',
          value: toFirestoreValue(value),
        },
      },
    };
    if (typeof options.limit === 'number' && options.limit > 0) {
      structuredQuery.limit = Math.floor(options.limit);
    }
    const rows = await postJson(':runQuery', { structuredQuery });
    if (!Array.isArray(rows)) return [];
    const docs = [];
    for (const row of rows) {
      if (row && row.error) {
        throw buildRestError(Number(row.error.code) || 400, [row], row.error.message);
      }
      if (row && row.document) {
        const parsed = fromFirestoreDocument(row.document);
        if (parsed) docs.push(parsed);
      }
    }
    return docs;
  }

  function writeBatch() {
    const writes = [];
    return {
      set(collectionId, docId, data) {
        writes.push(buildSetWrite(collectionId, docId, data));
      },
      update(collectionId, docId, data) {
        writes.push(buildUpdateWrite(collectionId, docId, data));
      },
      async commit() {
        return commitWrites(writes);
      },
    };
  }

  return {
    projectId,
    databaseId: dbName,
    docPrefix,
    buildSetWrite,
    buildUpdateWrite,
    commitWrites,
    getDoc,
    setDoc,
    updateDoc,
    queryEq,
    writeBatch,
    isQuotaPaused,
    getQuotaCooldownRemainingMs,
    tripQuotaPause,
    clearQuotaPause,
  };
}
