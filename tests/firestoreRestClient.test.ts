import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createFirestoreRestClient,
  fromFirestoreDocument,
  fromFirestoreValue,
  serverTimestamp,
  toFirestoreValue,
} from '../lib/firestoreRestClient.js';

test('toFirestoreValue and fromFirestoreValue round-trip primitives, arrays, maps, and timestamps', () => {
  assert.deepEqual(toFirestoreValue(42), { integerValue: '42' });
  assert.deepEqual(toFirestoreValue(1.5), { doubleValue: 1.5 });
  assert.deepEqual(toFirestoreValue(Number.NaN), { nullValue: null });
  assert.deepEqual(toFirestoreValue(true), { booleanValue: true });
  assert.deepEqual(toFirestoreValue('hello'), { stringValue: 'hello' });
  assert.deepEqual(toFirestoreValue(null), { nullValue: null });

  const sample = {
    a: 10,
    b: 2.5,
    c: true,
    d: 'テスト',
    e: [1, 'two', { nested: false }],
    f: { emptyArr: [], emptyMap: {} },
  };
  const encoded = toFirestoreValue(sample);
  assert.deepEqual(fromFirestoreValue(encoded), sample);

  const parsedDoc = fromFirestoreDocument({
    name: 'projects/p/databases/db/documents/presence/abc123',
    fields: {
      visitorId: { stringValue: 'abc123' },
      lastSeenAt: { timestampValue: '2026-12-09T07:28:14.744Z' },
      tags: { arrayValue: {} },
    },
  });
  assert.deepEqual(parsedDoc, {
    id: 'abc123',
    data: {
      visitorId: 'abc123',
      lastSeenAt: '2026-12-09T07:28:14.744Z',
      tags: [],
    },
  });
});

test('createFirestoreRestClient builds valid commit writes for batch set/update and executes runQuery', async () => {
  const calls = [];
  const fakeFetch = async (url, init) => {
    calls.push({ url, body: JSON.parse(init.body) });
    if (url.includes(':runQuery')) {
      return {
        ok: true,
        status: 200,
        async text() {
          return JSON.stringify([
            {
              document: {
                name: 'projects/proj/databases/db1/documents/admins/v1',
                fields: {
                  verified: { booleanValue: true },
                  username: { stringValue: '管理者' },
                },
              },
            },
          ]);
        },
      };
    }
    return {
      ok: true,
      status: 200,
      async text() {
        return JSON.stringify({ writeResults: [{ updateTime: '2026-12-09T07:30:00Z' }] });
      },
    };
  };

  const client = createFirestoreRestClient({
    projectId: 'proj',
    databaseId: 'db1',
    apiKey: 'key_123',
    fetchImpl: fakeFetch,
  });

  const rows = await client.queryEq('admins', 'serverAuth', 'secret');
  assert.deepEqual(rows, [
    { id: 'v1', data: { verified: true, username: '管理者' } },
  ]);
  assert.equal(
    calls[0].url,
    'https://firestore.googleapis.com/v1/projects/proj/databases/db1/documents:runQuery?key=key_123'
  );
  assert.equal(calls[0].body.structuredQuery.from[0].collectionId, 'admins');

  const batch = client.writeBatch();
  batch.set('presenceGates', 'v1', {
    visitorId: 'v1',
    serverAuth: 'secret',
    updatedAt: serverTimestamp(),
  });
  batch.update('presence', 'v1', {
    isOnline: true,
    lastSeenAt: serverTimestamp(),
  });
  await batch.commit();

  assert.equal(
    calls[1].url,
    'https://firestore.googleapis.com/v1/projects/proj/databases/db1/documents:commit?key=key_123'
  );
  const writes = calls[1].body.writes;
  assert.equal(writes.length, 2);
  assert.equal(writes[0].updateMask, undefined);
  assert.deepEqual(writes[0].updateTransforms, [
    { fieldPath: 'updatedAt', setToServerValue: 'REQUEST_TIME' },
  ]);
  assert.deepEqual(writes[1].updateMask, { fieldPaths: ['isOnline'] });
  assert.deepEqual(writes[1].currentDocument, { exists: true });
  assert.deepEqual(writes[1].updateTransforms, [
    { fieldPath: 'lastSeenAt', setToServerValue: 'REQUEST_TIME' },
  ]);
});
