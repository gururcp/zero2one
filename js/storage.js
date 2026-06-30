// js/storage.js — tiny localStorage wrapper with namespacing
const NS = 'z2p:';

export const storage = {
  get(key, fallback = null) {
    try {
      const raw = localStorage.getItem(NS + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try { localStorage.setItem(NS + key, JSON.stringify(value)); } catch {}
  },
  remove(key) {
    try { localStorage.removeItem(NS + key); } catch {}
  },
  clearAll() {
    try {
      Object.keys(localStorage)
        .filter(k => k.startsWith(NS))
        .forEach(k => localStorage.removeItem(k));
    } catch {}
  }
};

// App-level helpers
export const profile = {
  get()  { return storage.get('profile', null); },
  set(p) { storage.set('profile', p); },
  exists() { return !!storage.get('profile', null); }
};

export const plan = {
  get()  { return storage.get('plan', null); },
  set(p) { storage.set('plan', p); },
  exists() { return !!storage.get('plan', null); },
  clear() { storage.remove('plan'); }
};

export const logs = {
  all() { return storage.get('logs', []); },
  add(entry) {
    const list = storage.get('logs', []);
    list.push({ ...entry, at: Date.now() });
    storage.set('logs', list);
  },
  clear() { storage.remove('logs'); }
};
