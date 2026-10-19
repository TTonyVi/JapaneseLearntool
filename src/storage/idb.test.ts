import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { createIdbRepo } from './idb';
import { createWord } from '../lib/words';

describe('IndexedDB repo', () => {
  it('keeps data after the repo is re-opened (reload)', async () => {
    const name = `test-${Math.random()}`;
    const first = await createIdbRepo(name);
    const w = createWord('染みる', new Date(), { reading: 'しみる', meaning: 'thấm' });
    await first.putWords([w]);

    const reopened = await createIdbRepo(name);
    const data = await reopened.loadAll();
    expect(data.words).toHaveLength(1);
    expect(data.words[0].reading).toBe('しみる');
  });

  it('deletes a word and replaces all data', async () => {
    const repo = await createIdbRepo(`test-${Math.random()}`);
    const a = createWord('見かける');
    const b = createWord('控える');
    await repo.putWords([a, b]);
    await repo.deleteWord(a.id);
    expect((await repo.loadAll()).words.map((w) => w.text)).toEqual(['控える']);
    await repo.replaceAll({ words: [a], sessions: [], attempts: [] });
    expect((await repo.loadAll()).words.map((w) => w.text)).toEqual(['見かける']);
  });

  it('upgrades a version-1 database without losing data, then keeps only the latest backups', async () => {
    const name = `test-${Math.random()}`;
    const old = createWord('染みる', new Date(), { reading: 'しみる', meaning: 'thấm' });
    // Dựng cơ sở dữ liệu phiên bản 1 (chưa có kho sao lưu) như người dùng đang có.
    await new Promise<void>((resolve, reject) => {
      const open = indexedDB.open(name, 1);
      open.onupgradeneeded = () => {
        for (const s of ['words', 'sessions', 'attempts']) open.result.createObjectStore(s, { keyPath: 'id' });
      };
      open.onsuccess = () => {
        const tx = open.result.transaction('words', 'readwrite');
        tx.objectStore('words').put(old);
        tx.oncomplete = () => {
          open.result.close();
          resolve();
        };
        tx.onerror = () => reject(tx.error);
      };
      open.onerror = () => reject(open.error);
    });

    const repo = await createIdbRepo(name);
    expect((await repo.loadAll()).words.map((w) => w.text)).toEqual(['染みる']);
    expect(await repo.latestBackup()).toBeUndefined();
    for (let i = 0; i < 5; i++) await repo.saveBackup('thử', `{"n":${i}}`, new Date(2026, 0, 1 + i));
    expect((await repo.latestBackup())!.json).toBe('{"n":4}');
    // Chỉ giữ 3 bản mới nhất.
    const again = await createIdbRepo(name);
    await again.saveBackup('thử', '{"n":5}', new Date(2026, 0, 10));
    expect((await again.latestBackup())!.json).toBe('{"n":5}');
  });
});
