import type { AppData, Attempt, Session, Word } from '../types';

export interface Repo {
  loadAll(): Promise<AppData>;
  putWords(words: Word[]): Promise<void>;
  deleteWord(id: string): Promise<void>;
  putSession(session: Session): Promise<void>;
  addAttempts(attempts: Attempt[]): Promise<void>;
  /** Thay toàn bộ dữ liệu bằng `data` trong một transaction. */
  replaceAll(data: AppData): Promise<void>;
}

const STORES = ['words', 'sessions', 'attempts'] as const;
type StoreName = (typeof STORES)[number];

function req<T>(r: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
}

function done(tx: IDBTransaction): Promise<void> {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('Transaction aborted'));
  });
}

export function openDb(name: string): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open(name, 1);
    open.onupgradeneeded = () => {
      for (const s of STORES) open.result.createObjectStore(s, { keyPath: 'id' });
    };
    open.onsuccess = () => resolve(open.result);
    open.onerror = () => reject(open.error);
  });
}

export async function createIdbRepo(name = 'japanese-vocab-trainer'): Promise<Repo> {
  const db = await openDb(name);

  const putAll = async (store: StoreName, items: unknown[]) => {
    const tx = db.transaction(store, 'readwrite');
    const os = tx.objectStore(store);
    items.forEach((i) => os.put(i));
    await done(tx);
  };

  return {
    async loadAll() {
      const tx = db.transaction([...STORES], 'readonly');
      const [words, sessions, attempts] = await Promise.all(STORES.map((s) => req(tx.objectStore(s).getAll())));
      return { words, sessions, attempts } as AppData;
    },
    putWords: (words) => putAll('words', words),
    async deleteWord(id) {
      const tx = db.transaction('words', 'readwrite');
      tx.objectStore('words').delete(id);
      await done(tx);
    },
    putSession: (s) => putAll('sessions', [s]),
    addAttempts: (a) => putAll('attempts', a),
    async replaceAll(data) {
      const tx = db.transaction([...STORES], 'readwrite');
      for (const s of STORES) tx.objectStore(s).clear();
      data.words.forEach((w) => tx.objectStore('words').put(w));
      data.sessions.forEach((s) => tx.objectStore('sessions').put(s));
      data.attempts.forEach((a) => tx.objectStore('attempts').put(a));
      await done(tx);
    },
  };
}
