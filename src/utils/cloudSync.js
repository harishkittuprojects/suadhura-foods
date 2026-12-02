const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

const LOCAL_ONLY_KEYS = new Set([
  'sumadhura_cart',
  'sumadhura_wishlist',
  'sumadhura_user',
  'sumadhura_selected_address',
  'sumadhura_active_order',
  'sumadhura_one',
  'sumadhura_pricing_mode',
]);

const shouldSyncKey = (key) =>
  typeof key === 'string' && key.startsWith('sumadhura_') && !LOCAL_ONLY_KEYS.has(key);

const nativeSetItem = Storage.prototype.setItem;
const pendingTimers = new Map();
let hookInstalled = false;

const pushKeyToCloud = async (key, rawValue) => {
  try {
    let parsedValue = rawValue;
    try {
      parsedValue = JSON.parse(rawValue);
    } catch {
      // Keep raw string when not JSON
    }

    await fetch(`${API_BASE}/api/sync/${encodeURIComponent(key)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ value: parsedValue }),
      keepalive: true,
    });
  } catch {
    // Offline or local dev without backend: localStorage remains authoritative
  }
};

const schedulePush = (key, rawValue) => {
  if (pendingTimers.has(key)) {
    clearTimeout(pendingTimers.get(key));
  }
  const timer = setTimeout(() => {
    pendingTimers.delete(key);
    pushKeyToCloud(key, rawValue);
  }, 250);
  pendingTimers.set(key, timer);
};

export const installCloudSyncHook = () => {
  if (hookInstalled || typeof window === 'undefined' || !window.localStorage) return;
  hookInstalled = true;

  const originalSetItem = window.localStorage.setItem.bind(window.localStorage);
  window.localStorage.setItem = function syncedSetItem(key, value) {
    originalSetItem(key, value);
    if (shouldSyncKey(key)) {
      schedulePush(key, String(value));
    }
  };
};

export const hydrateFromCloud = async () => {
  if (typeof window === 'undefined' || !window.localStorage) return;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 2500);

  try {
    const res = await fetch(`${API_BASE}/api/sync`, { signal: controller.signal });
    if (!res.ok) return;

    const rows = await res.json();
    if (!Array.isArray(rows)) return;

    const cloudKeys = new Set();
    for (const row of rows) {
      if (!row?.key || !shouldSyncKey(row.key)) continue;
      cloudKeys.add(row.key);
      const serialized =
        typeof row.value === 'string' ? row.value : JSON.stringify(row.value);
      nativeSetItem.call(window.localStorage, row.key, serialized);
    }

    // Seed any existing local shared keys that are not yet in PostgreSQL
    for (let i = 0; i < window.localStorage.length; i += 1) {
      const k = window.localStorage.key(i);
      if (k && shouldSyncKey(k) && !cloudKeys.has(k)) {
        const val = window.localStorage.getItem(k);
        if (val !== null) {
          pushKeyToCloud(k, val);
        }
      }
    }
  } catch {
    // Ignore when backend is unreachable (e.g. local Vite dev without API)
  } finally {
    clearTimeout(timeout);
  }
};
