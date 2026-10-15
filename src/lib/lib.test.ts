import { describe, expect, it } from 'vitest';
import { shuffle, shuffleSpread } from './shuffle';
import { applyAnswer, initialSrs, isDue, wordStatus } from './srs';
import { classifyInput, createWord, parseWordList } from './words';
import { generatePractice, generateQuestion, generateQuiz, latestWrongAttempts } from './quizGen';
import { RETRIES_PER_WRONG, placeRetries, advance, answerCurrent, createSession, currentAnswer, reshuffleOptions, scoreOf, unseenTypesForWord, wrongQuestions } from './session';
import { buildExplanation } from './explain';
import { exportBackup, mergeData, parseBackupText, validateBackup } from './backup';
import { createSampleWords } from './sampleWords';
import { groupByDay } from './groupByDay';
import { pickReviewWords, pickWeakWords } from './review';
import type { Word } from '../types';

/** RNG xác định để test lặp lại được (mulberry32). */
function seeded(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const NOW = new Date('2026-01-10T09:00:00');
const samples = (n = 8): Word[] => createSampleWords(new Set(), NOW).slice(0, n);
const ctx = (words: Word[], seed = 1) => ({ allWords: words, mode: 'jlpt' as const, rng: seeded(seed) });

describe('shuffle', () => {
  it('is a permutation and does not mutate the input', () => {
    const src = [1, 2, 3, 4, 5, 6, 7, 8];
    const out = shuffle(src, seeded(3));
    expect([...out].sort()).toEqual(src);
    expect(src).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });

  it('spreads words so none repeats within the window when possible', () => {
    const items = Array.from({ length: 30 }, (_, i) => ({ w: `w${i % 6}`, i }));
    for (let seed = 1; seed <= 20; seed++) {
      const out = shuffleSpread(items, (x) => x.w, seeded(seed));
      expect(out).toHaveLength(30);
      for (let i = 0; i < out.length; i++) {
        for (let j = Math.max(0, i - 4); j < i; j++) expect(out[j].w).not.toBe(out[i].w);
      }
    }
  });
});

describe('review scheduling', () => {
  it('wrong answer makes the word due immediately and resets the box', () => {
    const s = applyAnswer({ ...initialSrs(), box: 3, correctCount: 3 }, false, NOW);
    expect(s.box).toBe(0);
    expect(s.incorrectCount).toBe(1);
    expect(isDue(s, NOW)).toBe(true);
    expect(wordStatus(s, NOW)).toBe('due');
  });

  it('correct answers advance the box once per day with fixed intervals', () => {
    const a = applyAnswer(initialSrs(), true, NOW);
    expect(a.box).toBe(1);
    expect(new Date(a.nextReview!).getTime() - NOW.getTime()).toBe(24 * 3600 * 1000);
    const b = applyAnswer(a, true, new Date(NOW.getTime() + 3600_000));
    expect(b.box).toBe(1);
    expect(b.correctCount).toBe(2);
    const c = applyAnswer(b, true, new Date('2026-01-11T10:00:00'));
    expect(c.box).toBe(2);
  });

  it('classifies status: new, learning, mastered, due', () => {
    expect(wordStatus(initialSrs(), NOW)).toBe('new');
    const learning = applyAnswer(initialSrs(), true, NOW);
    expect(wordStatus(learning, NOW)).toBe('learning');
    expect(wordStatus({ ...learning, box: 4 }, NOW)).toBe('mastered');
    expect(wordStatus(learning, new Date('2026-02-01'))).toBe('due');
  });

  it('review picking prioritises due and previously wrong words', () => {
    const words = samples(6);
    words[0].srs = applyAnswer(initialSrs(), false, new Date('2026-01-01'));
    words[1].srs = applyAnswer(initialSrs(), true, new Date('2026-01-01'));
    const picked = pickReviewWords(words, NOW, 2, seeded(5));
    expect(picked.map((w) => w.id).sort()).toEqual([words[0].id, words[1].id].sort());
  });
});

describe('words input', () => {
  it('parses multiple delimiters and trims', () => {
    expect(parseWordList(' 染みる\n見かける、振り向く,控える ;  \n')).toEqual(['染みる', '見かける', '振り向く', '控える']);
  });

  it('handles empty input', () => {
    expect(parseWordList('   \n ')).toEqual([]);
  });

  it('detects duplicates without overwriting', () => {
    const existing = [createWord('染みる')];
    const r = classifyInput(['染みる', '見かける', '見かける'], existing);
    expect(r.existing.map((e) => e.text)).toEqual(['染みる']);
    expect(r.fresh).toEqual(['見かける']);
    expect(r.duplicatesInInput).toEqual(['見かける']);
  });
});

describe('quiz generation', () => {
  it('creates five question types per complete word and mixes words', () => {
    const words = samples(3);
    const { questions, skipped } = generateQuiz(words, ctx(words));
    expect(skipped).toEqual([]);
    expect(questions).toHaveLength(15);
    const types = new Set(questions.filter((q) => q.wordId === words[0].id).map((q) => q.type));
    expect(types.size).toBe(5);
    // không phải 3 nhóm liên tiếp theo từ
    const groups = questions.reduce((n, q, i) => n + (i > 0 && questions[i - 1].wordId !== q.wordId ? 1 : 0), 0);
    expect(groups).toBeGreaterThan(5);
    questions.forEach((q) => expect(q.options[q.correctIndex]).toBeTruthy());
  });

  it('varies the position of the correct option', () => {
    const words = samples(8);
    const { questions } = generateQuiz(words, ctx(words, 9));
    expect(new Set(questions.map((q) => q.correctIndex)).size).toBeGreaterThan(1);
  });

  it('skips questions with a reason instead of inventing content', () => {
    const w = createWord('染みる');
    const { questions, skipped } = generateQuiz([w], ctx([w]));
    expect(questions).toHaveLength(0);
    expect(skipped.map((s) => s.type).sort()).toEqual(['fill', 'kanji', 'meaning', 'reading', 'usage']);
    skipped.forEach((s) => expect(s.reason.length).toBeGreaterThan(5));
  });

  it('skips the reading question for pure-hiragana words', () => {
    const w = createWord('ほとんど', NOW, { reading: 'ほとんど', meaning: 'hầu hết' });
    const r = generateQuestion('reading', w, ctx([w]));
    expect('skipped' in r).toBe(true);
  });

  it('skips fill-in-the-blank when the sentence lacks the target form', () => {
    const [w] = samples(1);
    const bad: Word = { ...w, example: { ja: '今日は天気がいい。', vi: '', form: undefined } };
    expect('skipped' in generateQuestion('fill', bad, ctx([bad]))).toBe(true);
  });

  it('builds practice questions only from latest incorrect attempts', () => {
    const words = samples(2);
    const att = (wordId: string, type: 'meaning' | 'reading', correct: boolean, at: string) => ({
      id: at + wordId + type, sessionId: 's', wordId, wordText: '', type, correct, at,
    });
    const attempts = [
      att(words[0].id, 'meaning', false, '2026-01-01T00:00:00.000Z'),
      att(words[0].id, 'meaning', true, '2026-01-02T00:00:00.000Z'),
      att(words[1].id, 'reading', false, '2026-01-02T00:00:00.000Z'),
    ];
    const r = generatePractice(attempts, words, ctx(words));
    expect(r.questions).toHaveLength(1);
    expect(r.questions[0].wordId).toBe(words[1].id);
    expect(r.questions[0].type).toBe('reading');
  });
});

describe('session, scoring and explanations', () => {
  const setup = () => {
    const words = samples(3);
    const set = generateQuiz(words, ctx(words));
    return createSession(set.questions, set.skipped, 'jlpt', NOW);
  };

  const answerWith = (s: ReturnType<typeof setup>, right: boolean) => {
    const q = s.questions[s.seen];
    const pick =
      q.kind === 'typed'
        ? right
          ? q.options[q.correctIndex]
          : 'ばつ'
        : right
          ? q.correctIndex
          : (q.correctIndex + 1) % q.options.length;
    return advance(answerCurrent(s, pick, NOW).session, NOW);
  };

  it('re-asks wrong answers and only finishes when everything is correct', () => {
    let s = setup();
    const total = s.questions.length;
    let first = 0;
    let expectedRetries = 0;
    while (s.status === 'active') {
      const q = s.questions[s.seen];
      // Câu gốc: xen kẽ đúng/sai. Câu làm lại: luôn đúng.
      const right = q.retryOf ? true : first++ % 2 === 0;
      if (!right) expectedRetries += RETRIES_PER_WRONG[q.type];
      s = answerWith(s, right);
    }
    const sc = scoreOf(s);
    const wrongFirst = Math.floor(total / 2);
    expect(s.status).toBe('finished');
    expect(sc.firstTotal).toBe(total);
    expect(sc.firstCorrect).toBe(Math.ceil(total / 2));
    expect(sc.retries).toBe(expectedRetries);
    expect(sc.total).toBe(total + expectedRetries);
    expect(sc.remaining).toBe(0);
    expect(wrongQuestions(s)).toHaveLength(wrongFirst);
  });

  it('keeps asking the same question until it is answered correctly', () => {
    let s = setup();
    const original = s.questions[0];
    s = answerWith(s, false); // sai ở câu đầu
    expect(s.questions).toHaveLength(setup().questions.length + RETRIES_PER_WRONG[original.type]);
    const retry = s.questions[s.questions.length - 1];
    expect(retry.retryOf).toBe(original.id);
    expect(retry.wordId).toBe(original.wordId);
    expect(retry.options.slice().sort()).toEqual(original.options.slice().sort());
    // trả lời đúng hết phần còn lại, nhưng sai tiếp lần làm lại -> lại thêm một lần nữa
    while (s.seen < s.questions.length - 1) s = answerWith(s, true);
    expect(s.status).toBe('active');
    s = answerWith(s, false);
    expect(s.questions[s.questions.length - 1].retryOf).toBe(original.id);
    expect(s.status).toBe('active');
    while (s.status === 'active') s = answerWith(s, true);
    expect(s.status).toBe('finished');
  });

  it('marks retried answers so they do not count as first attempts', () => {
    let s = setup();
    s = answerWith(s, false);
    while (s.seen < s.questions.length - 1) s = answerWith(s, true);
    const out = answerCurrent(s, s.questions[s.seen].kind === 'typed' ? s.questions[s.seen].options[0] : s.questions[s.seen].correctIndex, NOW);
    expect(out.attempt?.retry).toBe(true);
  });

  it('does not allow answering twice or advancing without an answer', () => {
    const s0 = setup();
    const s = { ...s0, questions: s0.questions.filter((x) => x.kind !== 'typed') };
    expect(advance(s)).toBe(s);
    const first = answerCurrent(s, 0, NOW).session;
    const again = answerCurrent(first, 1, NOW);
    expect(again.session).toBe(first);
    expect(currentAnswer(first)?.selectedIndex).toBe(0);
  });

  it('keeps question order after a JSON round trip (resume)', () => {
    const s = setup();
    const restored = JSON.parse(JSON.stringify(s));
    expect(restored.questions.map((q: { id: string }) => q.id)).toEqual(s.questions.map((q) => q.id));
  });

  it('new sessions get a different shuffled order', () => {
    const words = samples(8);
    const a = generateQuiz(words, ctx(words, 1)).questions.map((q) => `${q.wordId}${q.type}`);
    const b = generateQuiz(words, ctx(words, 2)).questions.map((q) => `${q.wordId}${q.type}`);
    expect(a).not.toEqual(b);
  });

  it('explains both correct and incorrect answers', () => {
    const q = setup().questions.find((x) => x.kind !== 'typed')!;
    const ok = buildExplanation(q, q.correctIndex);
    const bad = buildExplanation(q, (q.correctIndex + 1) % q.options.length);
    expect(ok.correct).toBe(true);
    expect(ok.correctOption).toBe(q.options[q.correctIndex]);
    expect(ok.meaning).toBeTruthy();
    expect(ok.exampleVi).toBeTruthy();
    expect(bad.correct).toBe(false);
    expect(bad.wrongWhy).toBeTruthy();
    expect(bad.meaning).toBeTruthy();
  });

  it('reshuffled options keep the correct answer', () => {
    const q = setup().questions[0];
    const r = reshuffleOptions(q, seeded(4));
    expect(r.options[r.correctIndex]).toBe(q.options[q.correctIndex]);
    expect([...r.options].sort()).toEqual([...q.options].sort());
  });
});

describe('backup import/export', () => {
  const data = () => {
    const words = samples(3);
    const set = generateQuiz(words, ctx(words));
    return { words, sessions: [createSession(set.questions, [], 'jlpt', NOW)], attempts: [] };
  };

  it('round-trips through JSON', () => {
    const d = data();
    const r = parseBackupText(JSON.stringify(exportBackup(d, NOW)));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data.words).toHaveLength(3);
      expect(r.data.sessions[0].questions).toHaveLength(15);
    }
  });

  it('rejects invalid files with useful messages', () => {
    expect(parseBackupText('not json').ok).toBe(false);
    expect(validateBackup({ app: 'other', version: 1, words: [] }).ok).toBe(false);
    expect(validateBackup({ app: 'japanese-vocab-trainer', version: 1 }).ok).toBe(false);
    const bad = validateBackup({ app: 'japanese-vocab-trainer', version: 1, words: [{ text: '' }] });
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.errors[0]).toContain('words[0]');
  });

  it('rejects a session whose correctIndex is out of range', () => {
    const d = data();
    const file = JSON.parse(JSON.stringify(exportBackup(d, NOW)));
    file.sessions[0].questions[0].correctIndex = 99;
    expect(validateBackup(file).ok).toBe(false);
  });

  it('merge does not overwrite or duplicate existing words', () => {
    const d = data();
    const dup = { ...d.words[0], id: 'other-id' };
    const extra = createWord('新しい');
    const { data: merged, report } = mergeData(d, { words: [dup, extra], sessions: [], attempts: [] });
    expect(merged.words).toHaveLength(4);
    expect(report.skippedDuplicates).toEqual([d.words[0].text]);
    expect(report.addedWords).toBe(1);
  });
});

describe('explanations do not leak later answers', () => {
  const quiz = () => {
    const words = samples(1);
    const { questions } = generateQuiz(words, ctx(words));
    return questions;
  };

  it('shows only the field of the answered question while others are pending', () => {
    const qs = quiz();
    const meaningQ = qs.find((x) => x.type === 'meaning')!;
    const pending = new Set(qs.filter((x) => x !== meaningQ).map((x) => x.type));
    const e = buildExplanation(meaningQ, meaningQ.correctIndex, pending);
    expect(e.meaning).toBeTruthy();
    expect(e.reading).toBeTruthy(); // cách đọc và nghĩa luôn hiện
    expect(e.kanji).toHaveLength(0);
    expect(e.exampleJa).toBe('');
    expect(e.exampleVi).toBe('');
    expect(e.note).toBe('');
    expect(e.withheld).toBe(true);
  });

  it('shows everything once no other question of the word is pending', () => {
    const q = quiz()[0];
    const e = buildExplanation(q, q.correctIndex, new Set());
    expect(e.reading).toBeTruthy();
    expect(e.meaning).toBeTruthy();
    expect(e.exampleJa).toBeTruthy();
    expect(e.note).toBeTruthy();
    expect(e.withheld).toBe(false);
  });

  it('still explains a wrong answer while information is withheld', () => {
    const qs = quiz();
    const readingQ = qs.find((x) => x.type === 'reading')!;
    const pending = new Set(qs.filter((x) => x !== readingQ).map((x) => x.type));
    const e = buildExplanation(readingQ, -1, pending, 'ばつ');
    expect(e.correct).toBe(false);
    expect(e.wrongWhy).toBeTruthy();
    expect(e.reading).toBeTruthy();
    expect(e.meaning).toBeTruthy();
    expect(e.kanji).toHaveLength(0);
  });
});

describe('typed reading question', () => {
  const typedSession = () => {
    const words = samples(2);
    const { questions } = generateQuiz(words, ctx(words));
    const reading = questions.filter((q) => q.type === 'reading');
    return createSession([reading[0]], [], 'jlpt', NOW);
  };

  it('is generated without needing distractors', () => {
    const w = createWord('染みる', NOW, { reading: 'しみる', meaning: 'thấm' });
    const r = generateQuestion('reading', w, ctx([w]));
    expect('question' in r && r.question.kind === 'typed').toBe(true);
  });

  it('grades typed input, tolerating spaces and katakana', () => {
    const base = typedSession();
    const correct = base.questions[0].options[0];
    expect(answerCurrent(base, correct, NOW).correct).toBe(true);
    expect(answerCurrent(base, ' ' + correct + ' ', NOW).correct).toBe(true);
    const kata = correct.replace(/[ぁ-ゖ]/g, (c) => String.fromCharCode(c.charCodeAt(0) + 0x60));
    expect(answerCurrent(base, kata, NOW).correct).toBe(true);
    expect(answerCurrent(base, 'ばつ', NOW).correct).toBe(false);
  });

  it('ignores empty input and numeric selections', () => {
    const base = typedSession();
    expect(answerCurrent(base, '   ', NOW).session).toBe(base);
    expect(answerCurrent(base, 0, NOW).session).toBe(base);
  });

  it('stores the typed text and explains a wrong answer', () => {
    const base = typedSession();
    const out = answerCurrent(base, 'ばつ', NOW);
    expect(out.session.answers[0].typed).toBe('ばつ');
    const e = buildExplanation(base.questions[0], -1, new Set(), 'ばつ');
    expect(e.correct).toBe(false);
    expect(e.wrongWhy).toContain('ばつ');
    expect(buildExplanation(base.questions[0], -1, new Set(), base.questions[0].options[0]).correct).toBe(true);
  });

  it('survives backup round trip', () => {
    const data = { words: samples(2), sessions: [typedSession()], attempts: [] };
    const r = parseBackupText(JSON.stringify(exportBackup(data, NOW)));
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.data.sessions[0].questions[0].kind).toBe('typed');
  });
});

describe('pickWeakWords', () => {
  it('picks n words from the weakest group and varies between calls', () => {
    const words = samples(8).map((w, i) => ({
      ...w,
      srs: { ...w.srs, incorrectCount: i, correctCount: 0 },
    }));
    // 2n = 6 từ yếu nhất là i = 7..2
    const weakest = new Set(words.slice(2).map((w) => w.id));
    const a = pickWeakWords(words, 3, seeded(1));
    expect(a).toHaveLength(3);
    a.forEach((w) => expect(weakest.has(w.id)).toBe(true));
    const sets = new Set(Array.from({ length: 10 }, (_, k) => pickWeakWords(words, 3, seeded(k + 1)).map((w) => w.id).sort().join()));
    expect(sets.size).toBeGreaterThan(1);
  });

  it('prefers less-reviewed words when wrong counts tie, and handles few words', () => {
    const words = samples(3).map((w, i) => ({ ...w, srs: { ...w.srs, incorrectCount: 1, correctCount: i * 5 } }));
    expect(pickWeakWords(words, 7, seeded(2))).toHaveLength(3);
    expect(pickWeakWords([], 7, seeded(2))).toEqual([]);
  });
});

describe('explanations for re-asked questions', () => {
  it('shows the full explanation on a retry once nothing new is left for that word', () => {
    const words = samples(1);
    const { questions } = generateQuiz(words, ctx(words));
    let s = createSession(questions, [], 'jlpt', NOW);
    const answerRight = (right: boolean) => {
      const q = s.questions[s.seen];
      const sel = q.kind === 'typed' ? (right ? q.options[0] : 'ばつ') : right ? q.correctIndex : (q.correctIndex + 1) % q.options.length;
      s = advance(answerCurrent(s, sel, NOW).session, NOW);
    };
    answerRight(false); // sai câu đầu -> có bản làm lại ở cuối
    while (s.seen < s.questions.length - 1) answerRight(true);
    const retry = s.questions[s.seen];
    expect(retry.retryOf).toBeTruthy();
    const pending = unseenTypesForWord(s, retry);
    expect(pending.size).toBe(0);
    const e = buildExplanation(retry, retry.kind === 'typed' ? -1 : retry.correctIndex, pending, retry.kind === 'typed' ? 'ばつ' : undefined);
    expect(e.withheld).toBe(false);
    expect(e.meaning).toBeTruthy();
    expect(e.reading).toBeTruthy();
    expect(e.exampleJa).toBeTruthy();
    expect(e.correctOption).toBeTruthy();
  });

  it('still withholds details for never-seen questions of the same word', () => {
    const words = samples(1);
    const { questions } = generateQuiz(words, ctx(words));
    const s = createSession(questions, [], 'jlpt', NOW);
    const q = s.questions[0];
    expect(unseenTypesForWord(s, q).size).toBe(questions.length - 1);
  });
});

describe('reading questions are repeated twice after each mistake', () => {
  it('adds two retries for a wrong reading answer and one for other types', () => {
    const words = samples(2);
    const { questions } = generateQuiz(words, ctx(words));
    const reading = questions.find((q) => q.type === 'reading')!;
    const other = questions.find((q) => q.type === 'meaning')!;
    const first = (q: typeof reading) => createSession([q], [], 'jlpt', NOW);
    expect(RETRIES_PER_WRONG.reading).toBe(2);

    const s1 = first(reading);
    const wrongReading = answerCurrent(s1, 'ばつ', NOW).session;
    expect(wrongReading.questions.filter((x) => x.retryOf === s1.questions[0].id)).toHaveLength(2);

    const s2 = first(other);
    const wrongOther = answerCurrent(s2, (other.correctIndex + 1) % other.options.length, NOW).session;
    expect(wrongOther.questions.filter((x) => x.retryOf === s2.questions[0].id)).toHaveLength(1);
  });

  it('adds two more every time a reading retry is wrong again', () => {
    const words = samples(1);
    const reading = generateQuiz(words, ctx(words)).questions.find((q) => q.type === 'reading')!;
    let s = createSession([reading], [], 'jlpt', NOW);
    s = advance(answerCurrent(s, 'ばつ', NOW).session, NOW); // +2
    expect(s.questions).toHaveLength(3);
    s = advance(answerCurrent(s, 'ばつ', NOW).session, NOW); // sai lại: +2
    expect(s.questions).toHaveLength(5);
    s = advance(answerCurrent(s, reading.options[0], NOW).session, NOW);
    s = advance(answerCurrent(s, reading.options[0], NOW).session, NOW);
    s = advance(answerCurrent(s, reading.options[0], NOW).session, NOW);
    expect(s.status).toBe('finished');
  });
});

describe('latestWrongAttempts', () => {
  const att = (id: string, wordId: string, type: 'meaning' | 'reading', correct: boolean, at: string) => ({
    id, sessionId: 's', wordId, wordText: '', type, correct, at,
  });
  it('drops questions that were later answered correctly', () => {
    const r = latestWrongAttempts([
      att('1', 'a', 'meaning', false, '2026-01-01T00:00:00.000Z'),
      att('2', 'a', 'meaning', true, '2026-01-01T00:05:00.000Z'), // đã sửa đúng ở lượt làm lại
      att('3', 'b', 'reading', false, '2026-01-02T00:00:00.000Z'),
    ]);
    expect(r.map((x) => x.id)).toEqual(['3']);
  });
});

describe('retries of the same question are not adjacent', () => {
  const originOf = (q: { id: string; retryOf?: string }) => q.retryOf ?? q.id;

  it('separates the two reading retries when other questions remain', () => {
    const words = samples(2);
    const all = generateQuiz(words, ctx(words)).questions;
    const reading = all.find((q) => q.type === 'reading')!;
    const rest = all.filter((q) => q !== reading).slice(0, 4);
    const s = createSession([reading, ...rest], [], 'jlpt', NOW);
    const out = answerCurrent(s, 'ばつ', NOW).session;
    const idx = out.questions
      .map((q, i) => (q.retryOf === s.questions[0].id ? i : -1))
      .filter((i) => i >= 0);
    expect(idx).toHaveLength(2);
    expect(idx[1] - idx[0]).toBeGreaterThan(1);
    // không ai liền nhau cùng gốc trong phần còn lại
    for (let i = 1; i < out.questions.length; i++) {
      expect(originOf(out.questions[i]) === originOf(out.questions[i - 1])).toBe(false);
    }
  });

  it('keeps them together only when nothing else is left', () => {
    const words = samples(1);
    const reading = generateQuiz(words, ctx(words)).questions.find((q) => q.type === 'reading')!;
    const s = createSession([reading], [], 'jlpt', NOW);
    const out = answerCurrent(s, 'ばつ', NOW).session;
    expect(out.questions.map((q) => !!q.retryOf)).toEqual([false, true, true]);
  });

  it('places copies spaced inside the remaining questions', () => {
    const mk = (id: string) => ({ id } as never);
    const tail = [mk('a'), mk('b'), mk('c'), mk('d')];
    const out = placeRetries(tail, [mk('r1'), mk('r2')]) as { id: string }[];
    expect(out.map((q) => q.id)).toEqual(['a', 'b', 'r1', 'c', 'd', 'r2']);
  });
});

describe('groupByDay', () => {
  it('groups words by the local day they were added, newest day first', () => {
    const mk = (iso: string) => createWord('w' + iso, new Date(iso));
    const items = [mk('2026-10-12T09:00:00'), mk('2026-10-13T08:00:00'), mk('2026-10-13T20:00:00'), mk('2026-10-10T10:00:00')];
    const groups = groupByDay(items, new Date('2026-10-13T22:00:00'));
    expect(groups.map((g) => g.day)).toEqual(['2026-10-13', '2026-10-12', '2026-10-10']);
    expect(groups[0].items).toHaveLength(2);
    expect(groups[0].items[0].createdAt > groups[0].items[1].createdAt).toBe(true);
    expect(groups[0].label.startsWith('Hôm nay')).toBe(true);
    expect(groups[1].label.startsWith('Hôm qua')).toBe(true);
    expect(groupByDay([])).toEqual([]);
  });
});

describe('fixable skipped questions', () => {
  it('marks missing data as fixable and inherent limits as not fixable', () => {
    const noKanji = createWord('ほとんど', NOW, { reading: 'ほとんど', meaning: 'hầu hết' });
    const kanjiR = generateQuestion('kanji', noKanji, ctx([noKanji]));
    const readingR = generateQuestion('reading', noKanji, ctx([noKanji]));
    expect('skipped' in kanjiR && kanjiR.skipped.fixable).toBe(false);
    expect('skipped' in readingR && readingR.skipped.fixable).toBe(false);

    const empty = createWord('染みる');
    const meaningR = generateQuestion('meaning', empty, ctx([empty]));
    expect('skipped' in meaningR && meaningR.skipped.fixable).toBe(true);
  });
});

describe('example translation after fill / usage questions', () => {
  it('always shows the sentence and its translation for fill and usage questions', () => {
    const words = samples(3);
    const questions = generateQuiz(words, ctx(words)).questions.filter((x) => x.wordId === words[0].id);
    for (const type of ['fill', 'usage'] as const) {
      const q = questions.find((x) => x.type === type)!;
      const pending = new Set(questions.filter((x) => x !== q).map((x) => x.type)); // các câu khác chưa làm
      const e = buildExplanation(q, q.correctIndex, pending);
      expect(e.exampleJa).toBeTruthy();
      expect(e.exampleVi).toBeTruthy();
    }
  });

  it('still hides the example for other question types while fill/usage are pending', () => {
    const words = samples(3);
    const questions = generateQuiz(words, ctx(words)).questions.filter((x) => x.wordId === words[0].id);
    const q = questions.find((x) => x.type === 'meaning')!;
    const pending = new Set(questions.filter((x) => x !== q).map((x) => x.type));
    const e = buildExplanation(q, q.correctIndex, pending);
    expect(e.exampleJa).toBe('');
    expect(e.exampleVi).toBe('');
  });
});
