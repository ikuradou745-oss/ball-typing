// Shared WebSocket client for real-time Raid, Trade, Presence, News, Surveys & Admin Commands
// Works alongside (and seamlessly falls back from) Firestore to save quota and prevent 429 outages.

const listeners = new Map();
let socket = null;
let reconnectTimer = null;
let reconnectAttempt = 0;
let lastRegisterPayload = null;
let closedManually = false;
let connected = false;

function isStaticOrigin() {
  try {
    if (typeof window === 'undefined' || !window.location) return true;
    const host = String(window.location.hostname || '').toLowerCase();
    const proto = String(window.location.protocol || '').toLowerCase();
    if (proto === 'file:') return true;
    return (
      host.endsWith('.github.io') ||
      host.endsWith('.pages.dev') ||
      host.endsWith('.netlify.app') ||
      host.endsWith('.vercel.app')
    );
  } catch {
    return true;
  }
}

function getWsUrl() {
  if (typeof window === 'undefined' || !window.location) return '';
  const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
  return `${proto}//${window.location.host}/ws`;
}

function emitEvent(type, payload) {
  const set = listeners.get(type);
  if (set) {
    for (const cb of set) {
      try {
        cb(payload);
      } catch {
        // Ignore listener error
      }
    }
  }
  const wild = listeners.get('*');
  if (wild) {
    for (const cb of wild) {
      try {
        cb(payload);
      } catch {
        // Ignore listener error
      }
    }
  }
}

export function onWsEvent(type, callback) {
  if (typeof callback !== 'function') return () => {};
  let set = listeners.get(type);
  if (!set) {
    set = new Set();
    listeners.set(type, set);
  }
  set.add(callback);
  return () => {
    set.delete(callback);
    if (set.size === 0) listeners.delete(type);
  };
}

export function isWsConnected() {
  return Boolean(connected && socket && socket.readyState === 1);
}

export function sendWsMessage(payload) {
  if (!socket || socket.readyState !== 1) return false;
  try {
    socket.send(JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function registerWsClient(payload) {
  if (payload && typeof payload === 'object') {
    lastRegisterPayload = { ...(lastRegisterPayload || {}), ...payload };
  }
  if (isWsConnected() && lastRegisterPayload) {
    sendWsMessage({ type: 'register', ...lastRegisterPayload });
  } else {
    connectWsClient();
  }
}

function scheduleReconnect() {
  if (closedManually || isStaticOrigin() || reconnectTimer) return;
  const delayMs = Math.min(15000, 1000 * Math.pow(2, Math.min(reconnectAttempt, 4)));
  reconnectAttempt += 1;
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    connectWsClient();
  }, delayMs);
}

export function connectWsClient() {
  if (typeof WebSocket === 'undefined' || isStaticOrigin() || closedManually) return null;
  if (socket && (socket.readyState === 0 || socket.readyState === 1)) {
    return socket;
  }
  const url = getWsUrl();
  if (!url) return null;
  try {
    const ws = new WebSocket(url);
    socket = ws;

    ws.addEventListener('open', () => {
      connected = true;
      reconnectAttempt = 0;
      if (lastRegisterPayload) {
        sendWsMessage({ type: 'register', ...lastRegisterPayload });
      }
      emitEvent('ws_open', { connected: true });
    });

    ws.addEventListener('message', (event) => {
      try {
        const msg = JSON.parse(String(event.data || '{}'));
        if (msg && typeof msg.type === 'string') {
          emitEvent(msg.type, msg);
        }
      } catch {
        // Ignore malformed frame
      }
    });

    ws.addEventListener('close', () => {
      connected = false;
      if (socket === ws) socket = null;
      emitEvent('ws_close', { connected: false });
      scheduleReconnect();
    });

    ws.addEventListener('error', () => {
      // Close handler triggers reconnection
    });

    return ws;
  } catch {
    scheduleReconnect();
    return null;
  }
}

export function closeWsClient() {
  closedManually = true;
  if (reconnectTimer) {
    clearTimeout(reconnectTimer);
    reconnectTimer = null;
  }
  if (socket) {
    try {
      socket.close();
    } catch {
      // Ignore close error
    }
    socket = null;
  }
  connected = false;
}
