import { describe, expect, it } from 'vitest';
import { seededRng } from './testRng';
import { createGrammarPoint, generateGrammarPractice, generateGrammarQuestion, generateGrammarQuiz, hasGrammarContent, syncGrammarWord } from './grammar';
import { applyAiGrammar, normalizePattern, validateAiGrammar } from './aiGrammar';
import { buildExplanation } from './explain';
import { advance, answerCurrent, createSession } from './session';
import { exportBackup, parseBackupText } from './backup';
import { GRAMMAR_QUESTION_TYPES, isGrammarType } from '../types';
import type { Word } from '../types';

const NOW = new Date('2026-01-10T09:00:00');

const point = (pattern: string, meaning: string, n = 1): Word =>
  syncGrammarWord(
    createGrammarPoint(pattern, NOW, {
      meaning,
      note: 'Dùng trong văn viết.',
      level: 'unverified',
      grammar: {
        connection: `V-ない (bỏ ない) + ${pattern}`,
        examples: [
          {
            ja: `彼は謝${pattern}${n}。`.replace('〜', ''),
            vi: 'Anh ấy buộc phải xin lỗi.',
            blank: pattern.replace('〜', ''),
            wrongBlanks: ['ずにはいられない', 'わけにはいかない', 'に違いない'],
          },
          { ja: `約束${pattern.replace('〜', '')}だった。`, vi: 'Ví dụ 2.', blank: pattern.replace('〜', ''), wrongBlanks: ['ようだ', 'そうだ', 'らしい'] },
        ],
        meaningWrongs: ['không thể không làm', 'chắc chắn là', 'chỉ cần làm'],
        connectionPractice: { base: '食べる', correct: '食べざるを得ない', wrongs: ['食べるざるを得ない', '食べないざるを得ない', '食べてざるを得ない'] },
        usageWrongs: ['彼は学校へざるを得ない行った。', '雨なのでざるを得ない傘を買う。', '私はざるを得ないと思う本。'],
        comparison: { other: '〜ずにはいられない', correct: 'Một bên bất đắc dĩ, một bên không kìm được.', wrongs: ['Hai mẫu hoàn toàn giống nhau.', 'Mẫu này luôn là câu hỏi.', 'Mẫu này chỉ dùng trong văn nói.'] },
        similar: ['〜ずにはいられない'],
      },
    }),
  );

const ctx = (points: Word[], seed = 1) => ({ allPoints: points, rng: seededRng(seed) });

describe('grammar quiz generation', () => {
  it('creates the five grammar question types as multiple choice only', () => {
    const p = point('〜ざるを得ない', 'buộc phải, đành phải');
    const { questions, skipped } = generateGrammarQuiz([p], ctx([p]));
    expect(skipped).toEqual([]);
    expect(questions.map((q) => q.type).sort()).toEqual([...GRAMMAR_QUESTION_TYPES].sort());
    for (const q of questions) {
      expect(q.kind).toBe('choice');
      expect(q.options).toHaveLength(4);
      expect(q.options[q.correctIndex]).toBeTruthy();
      expect(new Set(q.options).size).toBe(4);
      expect(isGrammarType(q.type)).toBe(true);
    }
  });

  it('blanks the grammar chunk in the fill question', () => {
    const p = point('〜ざるを得ない', 'buộc phải');
    const r = generateGrammarQuestion('g_fill', p, ctx([p]));
    expect('question' in r).toBe(true);
    if ('question' in r) {
      expect(r.question.prompt).toContain('＿＿＿');
      expect(r.question.prompt).not.toContain('ざるを得ない');
      expect(r.question.options[r.question.correctIndex]).toBe('ざるを得ない');
    }
  });

  it('skips with a reason (not invented) when data is missing', () => {
    const empty = createGrammarPoint('〜に違いない', NOW);
    const { questions, skipped } = generateGrammarQuiz([empty], ctx([empty]));
    expect(questions).toHaveLength(0);
    expect(skipped.map((s) => s.type).sort()).toEqual([...GRAMMAR_QUESTION_TYPES].sort());
    skipped.forEach((s) => expect(s.reason.length).toBeGreaterThan(5));
    expect(hasGrammarContent(empty)).toBe(false);
  });

  it('keeps Vietnamese out of Japanese-only distractor slots', () => {
    const p = point('〜ざるを得ない', 'buộc phải');
    p.grammar!.usageWrongs = ['Đây là tiếng Việt', 'Câu khác tiếng Việt', 'Một câu nữa'];
    const r = generateGrammarQuestion('g_usage', p, ctx([p]));
    expect('skipped' in r).toBe(true);
  });

  it('builds practice only from the latest wrong grammar attempts', () => {
    const a = point('〜ざるを得ない', 'buộc phải');
    const b = point('〜に違いない', 'chắc chắn', 2);
    const att = (id: string, wordId: string, type: 'g_meaning' | 'g_fill', correct: boolean, at: string) => ({
      id, sessionId: 's', wordId, wordText: '', type, correct, at,
    });
    const set = generateGrammarPractice(
      [
        att('1', a.id, 'g_meaning', false, '2026-01-01T00:00:00.000Z'),
        att('2', a.id, 'g_meaning', true, '2026-01-02T00:00:00.000Z'),
        att('3', b.id, 'g_fill', false, '2026-01-02T00:00:00.000Z'),
      ],
      [a, b],
      ctx([a, b]),
    );
    expect(set.questions).toHaveLength(1);
    expect(set.questions[0].type).toBe('g_fill');
    expect(set.questions[0].wordId).toBe(b.id);
  });
});

describe('grammar session and explanation', () => {
  const session = () => {
    const pts = [point('〜ざるを得ない', 'buộc phải'), point('〜に違いない', 'chắc chắn', 2)];
    return { pts, s: createSession(generateGrammarQuiz(pts, ctx(pts)).questions, [], 'jlpt', NOW) };
  };

  it('runs, grades and retries like vocabulary questions', () => {
    let { s } = session();
    const q = s.questions[0];
    const out = answerCurrent(s, (q.correctIndex + 1) % q.options.length, NOW);
    expect(out.correct).toBe(false);
    expect(out.attempt?.type.startsWith('g_')).toBe(true);
    s = advance(out.session, NOW);
    expect(s.questions.length).toBe(session().s.questions.length + 1);
  });

  it('always shows meaning and connection rule, withholds similar patterns until the compare question', () => {
    const { s } = session();
    const q = s.questions.find((x) => x.type === 'g_meaning')!;
    const pending = new Set(s.questions.filter((x) => x.wordId === q.wordId && x !== q).map((x) => x.type));
    const e = buildExplanation(q, q.correctIndex, pending);
    expect(e.meaning).toBeTruthy();
    expect(e.connection).toBeTruthy();
    expect(e.withheld).toBe(true);
    const cq = s.questions.find((x) => x.type === 'g_connection' && x.wordId === q.wordId)!;
    const e2 = buildExplanation(cq, cq.correctIndex, pending);
    expect(e2.connection).toBeTruthy();
    const full = buildExplanation(q, q.correctIndex, new Set());
    expect(full.connection).toBeTruthy();
    expect(full.similar).toEqual(['〜ずにはいられない']);
  });

  it('survives a backup round trip with grammar words and questions', () => {
    const { pts, s } = session();
    const text = JSON.stringify(exportBackup({ words: pts, sessions: [s], attempts: [] }, NOW));
    const r = parseBackupText(text);
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.data.words[0].kind).toBe('grammar');
      expect(r.data.words[0].grammar?.examples.length).toBe(2);
      expect(r.data.words[0].grammar?.connectionPractice?.correct).toBe('食べざるを得ない');
      expect(r.data.sessions[0].questions.length).toBe(s.questions.length);
    }
  });
});

describe('validateAiGrammar', () => {
  const good = () => ({
    pattern: '〜ざるを得ない',
    meaningVi: 'buộc phải, đành phải',
    connectionVi: 'V-ない (bỏ ない) + ざるを得ない',
    usageVi: 'Văn viết, trang trọng.',
    jlptLevel: 'N2',
    jlptLevelVerified: false,
    examples: [
      { ja: '雨なので、中止せざるを得なかった。', vi: 'Vì mưa nên đành phải hủy.', blank: 'ざるを得なかった', wrongBlanks: ['ずにはいられなかった', 'わけにはいかなかった', 'に違いなかった'] },
    ],
    meaningWrongs: ['không thể không', 'chắc chắn là', 'chỉ cần làm'],
    connectionPractice: { base: '食べる', correct: '食べざるを得ない', wrongs: ['食べるざるを得ない', '食べないざるを得ない', '食べてざるを得ない'] },
    usageWrongs: ['雨が降ってざるを得ないです。', '彼は大きいざるを得ない。', '本を読むざるを得ない人。'],
    comparison: { other: '〜ずにはいられない', correct: 'Mô tả đúng', wrongs: ['Sai 1', 'Sai 2', 'Sai 3'] },
    similarPatterns: ['〜ずにはいられない'],
  });

  it('accepts valid content, ignoring the 〜 prefix', () => {
    const r = validateAiGrammar(good(), 'ざるを得ない');
    expect(r.ok).toBe(true);
    expect(normalizePattern('〜 ざるを得ない')).toBe('ざるを得ない');
    if (r.ok) {
      expect(r.content.level).toBe('unverified');
      const merged = applyAiGrammar(createGrammarPoint('〜ざるを得ない', NOW), r.content, { provider: 'gemini', model: 'm' });
      expect(hasGrammarContent(merged)).toBe(true);
      expect(merged.example.form).toBe('ざるを得なかった');
      expect(merged.source).toBe('ai');
    }
  });

  it.each([
    ['wrong pattern', { pattern: '〜に違いない' }],
    ['missing meaning', { meaningVi: '' }],
    ['blank not in sentence', { examples: [{ ja: '雨なので中止した。', vi: 'x', blank: 'ざるを得ない', wrongBlanks: ['あ', 'い', 'う'] }] }],
    ['too few wrong blanks', { examples: [{ ja: '中止せざるを得ない。', vi: 'x', blank: 'ざるを得ない', wrongBlanks: ['ずにはいられない'] }] }],
    ['Vietnamese wrong blanks', { examples: [{ ja: '中止せざるを得ない。', vi: 'x', blank: 'ざるを得ない', wrongBlanks: ['sai một', 'sai hai', 'sai ba'] }] }],
    ['missing connection practice', { connectionPractice: undefined }],
    ['non-Japanese usage wrongs', { usageWrongs: ['sai 1', 'sai 2', 'sai 3'] }],
    ['no examples', { examples: [] }],
  ])('rejects: %s', (_l, patch) => {
    expect(validateAiGrammar({ ...good(), ...patch }, '〜ざるを得ない').ok).toBe(false);
  });

  it('marks a verified level and keeps comparison optional', () => {
    const item = { ...good(), jlptLevelVerified: true, comparison: undefined };
    const r = validateAiGrammar(item, '〜ざるを得ない');
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.content.level).toBe('N2');
      expect(r.content.grammar.comparison).toBeUndefined();
    }
  });
});
