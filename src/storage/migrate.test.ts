import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import { createIdbRepo } from './idb';
import { migrateToFsrs } from './migrate';
import { createWord } from '../lib/words';
import { initialSrs } from '../lib/srs';
import { parseBackupText } from '../lib/backup';

const T0 = new Date('2026-01-01T09:00:00');

const oldWord = () =>
  createWord('染みる', T0, {
    reading: 'しみる',
    meaning: 'thấm',
    favorite: true,
    note: 'ghi chú của tôi',
    srs: {
      box: 2,
      correctCount: 4,
      incorrectCount: 1,
      lastReviewed: '2026-01-01T09:00:00.000Z',
      nextReview: '2026-01-04T09:00:00.000Z',
      lastBoxUpDay: '2026-01-01',
    },
  });

describe('migration to FSRS', () => {
  it('backs up the old data first, then adds FSRS state without losing anything', async () => {
    const repo = await createIdbRepo(`mig-${Math.random()}`);
    const reviewed = oldWord();
    const fresh = createWord('見かける', T0, { reading: 'みかける', meaning: 'bắt gặp' });
    await repo.putWords([reviewed, fresh]);
    const loaded = await repo.loadAll();

    const m = await migrateToFsrs(repo, loaded);
    expect(m.count).toBe(1); // chỉ từ đã từng ôn
    const stored = await repo.loadAll();
    const after = stored.words.find((w) => w.id === reviewed.id)!;
    expect(after.srs.fsrs).toBeDefined();
    expect(after.srs.migrated).toBe('leitner');
    // Nội dung và tiến độ cũ còn nguyên.
    expect(after.note).toBe('ghi chú của tôi');
    expect(after.favorite).toBe(true);
    expect(after.srs.correctCount).toBe(4);
    expect(after.srs.box).toBe(2);
    expect(after.srs.nextReview).toBe('2026-01-04T09:00:00.000Z');
    expect(stored.words.find((w) => w.id === fresh.id)!.srs).toEqual(initialSrs());

    // Bản sao lưu trong trình duyệt là dữ liệu CŨ (chưa có FSRS) và đọc lại được.
    const backup = await repo.latestBackup();
    expect(backup).toBeDefined();
    const parsed = parseBackupText(backup!.json);
    expect(parsed.ok).toBe(true);
    expect(JSON.parse(backup!.json).words.find((w: { id: string }) => w.id === reviewed.id).srs.fsrs).toBeUndefined();
    expect(m.backupJson).toBe(backup!.json);
  });

  it('does nothing and makes no new backup when run again (page reload)', async () => {
    const repo = await createIdbRepo(`mig-${Math.random()}`);
    await repo.putWords([oldWord()]);
    await migrateToFsrs(repo, await repo.loadAll());
    const first = await repo.latestBackup();
    const again = await migrateToFsrs(repo, await repo.loadAll());
    expect(again.count).toBe(0);
    expect((await repo.latestBackup())!.id).toBe(first!.id);
  });
});
