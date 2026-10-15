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
});
