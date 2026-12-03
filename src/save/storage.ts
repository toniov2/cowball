export interface SaveSnapshot {
  id: number;
  ts: number;
  json: string;
}

const DB_NAME = 'cowball_v2_saves';
const STORE_NAME = 'snapshots';
const MAX_HISTORY = 8;

function openSaveDb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
          db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function writeSnapshot(json: string): Promise<void> {
  const db = await openSaveDb();
  if (!db) return;
  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.add({ ts: Date.now(), json });
      const getAllReq = store.getAllKeys();
      getAllReq.onsuccess = () => {
        const keys = getAllReq.result;
        if (keys.length > MAX_HISTORY) {
          const toDelete = keys.slice(0, keys.length - MAX_HISTORY);
          for (const k of toDelete) {
            store.delete(k);
          }
        }
      };
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        resolve();
      };
    } catch {
      db.close();
      resolve();
    }
  });
}

export async function listHistory(): Promise<SaveSnapshot[]> {
  const db = await openSaveDb();
  if (!db) return [];
  return new Promise((resolve) => {
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.getAll();
      req.onsuccess = () => {
        const list = (Array.isArray(req.result) ? req.result : []) as SaveSnapshot[];
        list.sort((a, b) => b.id - a.id);
        db.close();
        resolve(list);
      };
      req.onerror = () => {
        db.close();
        resolve([]);
      };
    } catch {
      db.close();
      resolve([]);
    }
  });
}

export async function readLatest(): Promise<SaveSnapshot | null> {
  const list = await listHistory();
  return list[0] ?? null;
}
