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
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

function closeOnce(db: IDBDatabase): () => void {
  let closed = false;
  return () => {
    if (closed) return;
    closed = true;
    try { db.close(); } catch { /* noop */ }
  };
}

export async function writeSnapshot(json: string): Promise<void> {
  const db = await openSaveDb();
  if (!db) return;
  const close = closeOnce(db);
  await new Promise<void>((resolve) => {
    const done = () => { close(); resolve(); };
    try {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.add({ ts: Date.now(), json });
      const getAllReq = store.getAllKeys();
      getAllReq.onsuccess = () => {
        const keys = getAllReq.result;
        if (keys.length > MAX_HISTORY) {
          for (let i = 0; i < keys.length - MAX_HISTORY; i++) store.delete(keys[i]!);
        }
      };
      tx.oncomplete = done;
      tx.onerror = done;
      tx.onabort = done;
    } catch {
      done();
    }
  });
}

export async function listHistory(): Promise<SaveSnapshot[]> {
  const db = await openSaveDb();
  if (!db) return [];
  const close = closeOnce(db);
  return new Promise((resolve) => {
    let settled = false;
    const finish = (list: SaveSnapshot[]) => {
      if (settled) return;
      settled = true;
      close();
      resolve(list);
    };
    try {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        const list = (Array.isArray(req.result) ? req.result : []) as SaveSnapshot[];
        list.sort((a, b) => b.id - a.id);
        finish(list);
      };
      req.onerror = () => finish([]);
      tx.onerror = () => finish([]);
      tx.onabort = () => finish([]);
    } catch {
      finish([]);
    }
  });
}

export async function readLatest(): Promise<SaveSnapshot | null> {
  const list = await listHistory();
  return list[0] ?? null;
}
