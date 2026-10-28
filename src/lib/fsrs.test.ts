import { describe, expect, it } from 'vitest';
import { FSRS, createEmptyCard, generatorParameters, type CardInput, type Grade } from 'ts-fsrs';
import { DESIRED_RETENTION, migrateLeitnerSrs, scheduleReview } from './fsrs';
import { countAnswer, dayKey, initialSrs, isDue, wordStatus } from './srs';
import { advance, answerCurrent, createSession, rateAnswer, wordGrade } from './session';
import { exportBackup, parseBackupText } from './backup';
import { createWord } from './words';
import { createSampleWords } from './sampleWords';
import { generateQuiz } from './quizGen';
import { seededRng } from './testRng';
import type { ReviewRating, Session, SrsState } from '../types';

const T0 = new Date('2026-01-01T09:00:00');
const DAY = 24 * 3600 * 1000;
const days = (n: number) => new Date(T0.getTime() + n * DAY);

// Bộ lập lịch tham chiếu, dựng độc lập với mã của ứng dụng.
const ref = new FSRS(
  generatorParameters({
    request_retention: 0.9,
    enable_fuzz: false,
    enable_short_term: true,
    learning_steps: ['1m', '10m'],
    relearning_steps: ['10m'],
  }),
);
const MIN = 60_000;
const intervalDays = (s: SrsState, from: Date) => Math.round((new Date(s.nextReview!).getTime() - from.getTime()) / DAY);
const intervalMinutes = (s: SrsState, from: Date) => Math.round((new Date(s.nextReview!).getTime() - from.getTime()) / MIN);

describe('FSRS scheduling', () => {
  it('uses desired retention 0.90', () => {
    expect(DESIRED_RETENTION).toBe(0.9);
  });

  it('new card: Again < Hard < Good < Easy and equal to the library output', () => {
    const ratings: ReviewRating[] = [1, 2, 3, 4];
    const out = ratings.map((r) => scheduleReview(initialSrs(), r, 's1', T0));
    // Bước học trong ngày: quên → 1 phút, khó → vài phút, tốt → 10 phút; dễ → tốt nghiệp ngay sang lịch theo ngày (8 ngày).
    const mins = out.map((s) => intervalMinutes(s, T0));
    expect(mins.slice(0, 3)).toEqual([1, 6, 10]);
    expect(intervalDays(out[3], T0)).toBe(8);
    expect(out.map((s) => s.fsrs!.state)).toEqual([1, 1, 1, 2]);
    ratings.forEach((r, i) => {
      const lib = ref.next(createEmptyCard(T0), T0, r as Grade).card;
      expect(out[i].fsrs!.stability).toBeCloseTo(lib.stability, 10);
      expect(out[i].fsrs!.difficulty).toBeCloseTo(lib.difficulty, 10);
      expect(out[i].nextReview).toBe(lib.due.toISOString());
    });
  });

  it('the next intervals come from FSRS, not from the old fixed 1/3/7/14/30 table', () => {
    let s = scheduleReview(initialSrs(), 3, 'a', T0);
    const seen: number[] = [intervalDays(s, T0)];
    let now = new Date(s.nextReview!);
    for (let i = 0; i < 4; i++) {
      s = scheduleReview(s, 3, 'r' + i, now);
      seen.push(intervalDays(s, now));
      now = new Date(s.nextReview!);
    }
    expect(seen).not.toEqual([1, 3, 7, 14, 30]);
    expect(seen).toEqual([...seen].sort((a, b) => a - b)); // mỗi lần nhớ tốt, khoảng cách tăng dần
    expect(new Set(seen).size).toBe(seen.length);
  });

  it('Again records a lapse, comes back within the day and is worse than Hard', () => {
    const learned = scheduleReview(scheduleReview(initialSrs(), 3, 'a0', T0), 3, 'a1', new Date(T0.getTime() + 10 * MIN));
    expect(learned.fsrs!.state).toBe(2);
    const base = learned;
    const when = new Date(base.nextReview!);
    const again = scheduleReview(base, 1, 'b', when);
    expect(again.fsrs!.lapses).toBe(1);
    expect(again.fsrs!.state).toBe(3); // học lại
    expect(intervalMinutes(again, when)).toBe(10);
    expect(again.history!.at(-1)!.rating).toBe(1);
    const hard = scheduleReview(base, 2, 'c', when);
    expect(again.fsrs!.stability).toBeLessThan(hard.fsrs!.stability);
  });

  it('overdue review earns a longer interval than an on-time one', () => {
    const base = scheduleReview(initialSrs(), 3, 'a', T0);
    const due = new Date(base.nextReview!);
    const onTime = scheduleReview(base, 3, 'x', due);
    const late = scheduleReview(base, 3, 'y', new Date(due.getTime() + 10 * DAY));
    expect(late.fsrs!.stability).toBeGreaterThan(onTime.fsrs!.stability);
  });

  it('schedules from the real review time, not from how many times the app was opened', () => {
    const a = scheduleReview(initialSrs(), 3, 'a', T0);
    const b = scheduleReview(initialSrs(), 3, 'a', days(5));
    expect(new Date(b.nextReview!).getTime() - new Date(a.nextReview!).getTime()).toBe(5 * DAY);
    expect(b.lastReviewed).toBe(days(5).toISOString());
  });
});

describe('repeating within the same day', () => {
  it('a new word answered well comes back after 10 minutes, then graduates to day-based scheduling', () => {
    const first = scheduleReview(initialSrs(), 3, 'morning', T0);
    expect(first.fsrs!.state).toBe(1); // đang học
    expect(isDue(first, new Date(T0.getTime() + 5 * MIN))).toBe(false);
    expect(isDue(first, new Date(T0.getTime() + 11 * MIN))).toBe(true); // vẫn trong cùng ngày
    expect(wordStatus(first, new Date(T0.getTime() + 11 * MIN))).toBe('due');
    const second = scheduleReview(first, 3, 'later', new Date(T0.getTime() + 11 * MIN));
    expect(second.fsrs!.state).toBe(2);
    expect(intervalDays(second, new Date(T0.getTime() + 11 * MIN))).toBeGreaterThanOrEqual(1);
    expect(isDue(second, new Date(T0.getTime() + 12 * MIN))).toBe(false);
  });

  it('a forgotten word returns after about a minute, not the next day', () => {
    const wrong = scheduleReview(countAnswer(initialSrs(), false), 1, 's', T0);
    expect(intervalMinutes(wrong, T0)).toBe(1);
    expect(isDue(wrong, new Date(T0.getTime() + 30_000))).toBe(false);
    expect(isDue(wrong, new Date(T0.getTime() + 2 * MIN))).toBe(true);
  });

  it('a lapsed review card is relearned within the day (10 minutes)', () => {
    const learned = scheduleReview(scheduleReview(initialSrs(), 3, 'a', T0), 3, 'b', new Date(T0.getTime() + 10 * MIN));
    const when = new Date(learned.nextReview!);
    const lapsed = scheduleReview(learned, 1, 'c', when);
    expect(lapsed.fsrs!.state).toBe(3);
    expect(isDue(lapsed, new Date(when.getTime() + 11 * MIN))).toBe(true);
    expect(isDue(lapsed, new Date(when.getTime() + 5 * MIN))).toBe(false);
  });
});

describe('idempotent review per session', () => {
  it('re-applying the same session and rating does not add a second review', () => {
    const once = scheduleReview(initialSrs(), 3, 'sess', T0);
    const twice = scheduleReview(once, 3, 'sess', new Date(T0.getTime() + 60_000));
    expect(twice.history).toHaveLength(1);
    expect(twice.fsrs).toEqual(once.fsrs);
    expect(twice.history![0].at).toBe(once.history![0].at); // giữ thời điểm ôn đầu tiên
  });

  it('changing the rating in the same session replaces the review', () => {
    const good = scheduleReview(initialSrs(), 3, 'sess', T0);
    const easy = scheduleReview(good, 4, 'sess', new Date(T0.getTime() + 60_000));
    expect(easy.history).toHaveLength(1);
    expect(easy.fsrs).toEqual(scheduleReview(initialSrs(), 4, 'sess', T0).fsrs);
    const again = scheduleReview(easy, 1, 'sess', T0);
    expect(again.fsrs).toEqual(scheduleReview(initialSrs(), 1, 'sess', T0).fsrs);
    expect(again.history).toHaveLength(1);
  });

  it('does not rewrite an older session once a newer review exists', () => {
    const first = scheduleReview(initialSrs(), 3, 'one', T0);
    const second = scheduleReview(first, 3, 'two', days(4));
    expect(scheduleReview(second, 1, 'one', days(5))).toBe(second);
  });

  it('survives a reload (JSON round trip through the backup parser)', () => {
    const w = createWord('染みる', T0, { reading: 'しみる', meaning: 'thấm' });
    w.srs = scheduleReview(countAnswer(w.srs, true), 3, 'sess', T0);
    const text = JSON.stringify(exportBackup({ words: [w], sessions: [], attempts: [] }, T0));
    const r = parseBackupText(text);
    expect(r.ok).toBe(true);
    if (r.ok) {
      const back = r.data.words[0].srs;
      expect(back.fsrs).toEqual(w.srs.fsrs);
      expect(back.history).toEqual(w.srs.history);
      // Sau khi tải lại, ghi nhận lại cùng bài làm vẫn không tạo lần ôn thứ hai.
      expect(scheduleReview(back, 3, 'sess', days(1)).history).toHaveLength(1);
    }
  });
});

describe('grading a word inside a session', () => {
  const setup = () => {
    const words = createSampleWords(new Set(), T0).slice(0, 2);
    const { questions } = generateQuiz(words, { allWords: words, mode: 'jlpt', rng: seededRng(4) });
    return { words, session: createSession(questions, [], 'jlpt', T0) };
  };

  /** Làm hết bài; từ `wrongWordId` bị trả lời sai ở lần đầu của một câu. */
  const play = (s: Session, wrongWordId?: string): Session => {
    let cur = s;
    let spent = false;
    for (let guard = 0; guard < 200 && cur.status === 'active' && cur.seen < cur.questions.length; guard++) {
      const q = cur.questions[cur.seen];
      const makeWrong = !spent && q.wordId === wrongWordId && q.retryOf === undefined;
      let selection: number | string;
      if (q.kind === 'typed') selection = makeWrong ? 'zzz' : q.options[q.correctIndex];
      else selection = makeWrong ? (q.correctIndex + 1) % q.options.length : q.correctIndex;
      if (makeWrong) spent = true;
      cur = advance(answerCurrent(cur, selection, T0).session, T0);
    }
    return cur;
  };

  it('is Again when any first attempt was wrong; retries do not change that', () => {
    const { words, session } = setup();
    const done = play(session, words[0].id);
    expect(wordGrade(done, words[0].id)).toBe(1);
    expect(wordGrade(done, words[1].id)).toBe(3);
    const retries = done.questions.filter((q) => q.retryOf !== undefined);
    expect(retries.length).toBeGreaterThan(0);
  });

  it('uses the lowest self-rating and defaults to Good', () => {
    const { words, session } = setup();
    let s = play(session);
    const own = s.answers.filter((a) => s.questions.find((q) => q.id === a.questionId)!.wordId === words[1].id);
    expect(own.length).toBe(6);
    expect(wordGrade(s, words[1].id)).toBe(3);
    s = rateAnswer(s, own[0].questionId, 4);
    expect(wordGrade(s, words[1].id)).toBe(3); // còn câu chưa chọn "Dễ"
    own.forEach((a) => (s = rateAnswer(s, a.questionId, 4)));
    expect(wordGrade(s, words[1].id)).toBe(4);
    s = rateAnswer(s, own[1].questionId, 2);
    expect(wordGrade(s, words[1].id)).toBe(2);
  });

  it('a wrong answer cannot be rated up', () => {
    const { session } = setup();
    const q = session.questions[0];
    const wrong = q.kind === 'typed' ? 'zzz' : (q.correctIndex + 1) % q.options.length;
    const out = answerCurrent(session, wrong, T0);
    expect(rateAnswer(out.session, q.id, 4)).toBe(out.session);
    expect(wordGrade(out.session, q.wordId)).toBe(1);
  });

  it('one session produces exactly one review per word, even when answers are processed twice', () => {
    const { words, session } = setup();
    const done = play(session, words[0].id);
    for (const w of words) {
      let srs = initialSrs();
      for (const pass of [1, 2]) {
        const grade = wordGrade(done, w.id)!;
        srs = scheduleReview(srs, grade, done.id, new Date(T0.getTime() + pass * 1000));
      }
      expect(srs.history).toHaveLength(1);
    }
  });
});

describe('due dates by calendar day (time zone)', () => {
  // Test chạy trong Node; không thêm @types/node chỉ vì việc đổi múi giờ.
  const env = (globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env;
  const withTz = (tz: string, fn: () => void) => {
    const old = env.TZ;
    env.TZ = tz;
    try {
      fn();
    } finally {
      if (old === undefined) delete env.TZ;
      else env.TZ = old;
    }
  };
  const srsDueAt = (iso: string): SrsState => ({
    ...initialSrs(),
    correctCount: 1,
    nextReview: iso,
    lastReviewed: '2026-01-01T00:00:00.000Z',
  });

  it('a card due at 21:00 is already due at 08:00 the same day, but not the evening before', () => {
    const s = srsDueAt(new Date(2026, 0, 10, 21, 0).toISOString());
    expect(isDue(s, new Date(2026, 0, 10, 8, 0))).toBe(true);
    expect(isDue(s, new Date(2026, 0, 9, 23, 59))).toBe(false);
    expect(wordStatus(s, new Date(2026, 0, 10, 8, 0))).toBe('due');
  });

  it('follows the local calendar day in different time zones', () => {
    const dueIso = '2026-01-10T20:00:00.000Z';
    const nowIso = '2026-01-10T23:00:00.000Z';
    withTz('Asia/Ho_Chi_Minh', () => {
      expect(dayKey(new Date(dueIso))).toBe('2026-01-11');
      expect(isDue(srsDueAt(dueIso), new Date(nowIso))).toBe(true);
      expect(isDue(srsDueAt('2026-01-12T00:00:00.000Z'), new Date(nowIso))).toBe(false);
    });
    withTz('America/Los_Angeles', () => {
      expect(dayKey(new Date(dueIso))).toBe('2026-01-10');
      expect(isDue(srsDueAt(dueIso), new Date(nowIso))).toBe(true);
      expect(isDue(srsDueAt('2026-01-11T20:00:00.000Z'), new Date(nowIso))).toBe(false);
    });
  });
});

describe('migrating old Leitner data', () => {
  const old: SrsState = {
    box: 3,
    correctCount: 6,
    incorrectCount: 2,
    lastReviewed: '2026-01-01T09:00:00.000Z',
    nextReview: '2026-01-08T09:00:00.000Z',
    lastBoxUpDay: '2026-01-01',
  };

  it('estimates a card from the old schedule, flags it as approximate and keeps the due date', () => {
    const m = migrateLeitnerSrs(old);
    expect(m.migrated).toBe('leitner');
    expect(m.fsrs!.stability).toBe(7);
    expect(m.fsrs!.state).toBe(2);
    expect(m.fsrs!.due).toBe(old.nextReview);
    expect(m.fsrs!.difficulty).toBeGreaterThan(5);
    expect(m.correctCount).toBe(6);
    expect(m.incorrectCount).toBe(2);
    expect(m.box).toBe(3);
  });

  it('is idempotent and leaves never-reviewed words alone', () => {
    const m = migrateLeitnerSrs(old);
    expect(migrateLeitnerSrs(m)).toBe(m);
    const fresh = initialSrs();
    expect(migrateLeitnerSrs(fresh)).toBe(fresh);
  });

  it('continues with real FSRS reviews after migration', () => {
    const m = migrateLeitnerSrs(old);
    const reviewed = scheduleReview(m, 3, 'new-session', new Date(old.nextReview!));
    expect(reviewed.history).toHaveLength(1);
    expect(reviewed.fsrs!.stability).toBeGreaterThan(m.fsrs!.stability);
    expect(reviewed.migrated).toBe('leitner');
  });

  it('imports a version-1 backup file (no FSRS fields) by estimating the card', () => {
    const w = createWord('染みる', T0, { reading: 'しみる', meaning: 'thấm' });
    w.srs = { ...old };
    const file = { ...exportBackup({ words: [w], sessions: [], attempts: [] }, T0), version: 1 };
    const r = parseBackupText(JSON.stringify(file));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data.words[0].srs.migrated).toBe('leitner');
  });

  it('drops a corrupt FSRS block instead of crashing', () => {
    const w = createWord('染みる', T0);
    const file = JSON.parse(JSON.stringify(exportBackup({ words: [w], sessions: [], attempts: [] }, T0)));
    file.words[0].srs.fsrs = { due: 'not-a-date', state: 9 };
    file.words[0].srs.history = [{ at: 'x' }];
    const r = parseBackupText(JSON.stringify(file));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data.words[0].srs.fsrs).toBeUndefined();
      expect(r.data.words[0].srs.history).toBeUndefined();
    }
  });
});

describe('library API sanity', () => {
  it('accepts serialized cards (ISO strings) and matches the reference scheduler', () => {
    const c = scheduleReview(initialSrs(), 3, 'a', T0).fsrs!;
    const lib = ref.next(c as unknown as CardInput, days(3), 3 as Grade).card;
    const mine = scheduleReview({ ...initialSrs(), fsrs: c }, 3, 'b', days(3)).fsrs!;
    expect(mine.stability).toBeCloseTo(lib.stability, 10);
  });
});
