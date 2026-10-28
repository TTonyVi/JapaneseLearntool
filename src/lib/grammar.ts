import type {
  Attempt,
  GrammarData,
  GrammarExample,
  GrammarQuestionType,
  Question,
  SkippedQuestion,
  Word,
} from '../types';
import { GRAMMAR_QUESTION_TYPES } from '../types';
import { shuffle, shuffleSpread, type Rng } from './shuffle';
import { createWord } from './words';
import { patternLabel, senseReference } from './patternLabel';
import { latestWrongAttempts } from './quizGen';

const JAPANESE = /[぀-ヿ一-鿿]/;
const isJapanese = (t: string) => JAPANESE.test(t);
const BLANK = '＿＿＿';
const COUNT = 3;

export const emptyGrammarData = (): GrammarData => ({
  connection: '',
  examples: [],
  meaningWrongs: [],
  usageWrongs: [],
  similar: [],
});

export const isGrammarWord = (w: Word): boolean => w.kind === 'grammar';

export function createGrammarPoint(pattern: string, now: Date = new Date(), partial: Partial<Word> = {}): Word {
  return createWord(pattern, now, { kind: 'grammar', grammar: emptyGrammarData(), ...partial });
}

/** Mẫu câu đã đủ nội dung để luyện tập: có ý nghĩa và ít nhất một câu ví dụ. */
export function hasGrammarContent(w: Word): boolean {
  return !!(w.meaning.trim() && (w.grammar?.examples.length ?? 0) > 0);
}

/** Giữ các trường dùng chung (example...) đồng bộ với ví dụ đầu tiên của ngữ pháp. */
export function syncGrammarWord(w: Word): Word {
  const first = w.grammar?.examples[0];
  return { ...w, example: first ? { ja: first.ja, vi: first.vi, form: first.blank } : { ja: '', vi: '' } };
}

interface Cand {
  text: string;
  note?: string;
}

export interface GrammarCtx {
  allPoints: Word[];
  rng: Rng;
}

type GenResult = { question: Question } | { skipped: SkippedQuestion };

function skip(w: Word, type: GrammarQuestionType, reason: string, fixable = true): GenResult {
  return { skipped: { wordId: w.id, wordText: w.text, type, reason, fixable } };
}

function pick(
  correct: string,
  manual: string[],
  pool: Cand[],
  rng: Rng,
  accept: (t: string) => boolean = () => true,
): Cand[] {
  const seen = new Set([correct]);
  const out: Cand[] = [];
  const add = (c: Cand) => {
    const t = c.text.trim();
    if (!t || seen.has(t) || out.length >= COUNT || !accept(t)) return;
    seen.add(t);
    out.push({ ...c, text: t });
  };
  manual.forEach((m) => add({ text: m }));
  shuffle(pool, rng).forEach(add);
  return out;
}

function build(
  w: Word,
  type: GrammarQuestionType,
  prompt: string,
  promptSub: string | undefined,
  correct: string,
  wrongs: Cand[],
  rng: Rng,
): GenResult {
  if (wrongs.length < COUNT) {
    return skip(w, type, `Chưa đủ đáp án nhiễu (còn thiếu ${COUNT - wrongs.length}). Hãy bổ sung hoặc dùng AI.`);
  }
  const all = shuffle<Cand>([{ text: correct }, ...wrongs], rng);
  return {
    question: {
      id: '',
      kind: 'choice',
      wordId: w.id,
      type,
      prompt,
      promptSub,
      options: all.map((c) => c.text),
      correctIndex: all.findIndex((c) => c.text === correct),
      optionNotes: all.map((c) => c.note),
      word: w,
    },
  };
}

const others = (w: Word, all: Word[]) => all.filter((p) => p.id !== w.id && isGrammarWord(p));

function pickExample(
  examples: GrammarExample[],
  rng: Rng,
  usable: (e: GrammarExample) => boolean,
): GrammarExample | undefined {
  const list = examples.filter(usable);
  return list.length ? list[Math.floor(rng() * list.length)] : undefined;
}

export function generateGrammarQuestion(type: GrammarQuestionType, point: Word, ctx: GrammarCtx): GenResult {
  const g = point.grammar ?? emptyGrammarData();
  const { rng } = ctx;
  const pattern = point.text;
  // Mẫu nhiều nghĩa: không hỏi bằng tên + số mà đặt vào một câu hoàn chỉnh để xác định đúng nghĩa.
  const label = patternLabel(point);
  const ref = senseReference(point);
  // Câu kết hợp / cách dùng của mẫu nhiều nghĩa: nêu rõ ý nghĩa đang hỏi (ý nghĩa không phải đáp án của hai loại này,
  // còn câu tham chiếu thì có sẵn dạng kết hợp và cách dùng nên dễ lộ đáp án).
  const senseMeaning = ref ? point.meaning.trim() : '';

  switch (type) {
    case 'g_meaning': {
      if (!point.meaning.trim()) return skip(point, type, 'Chưa có ý nghĩa của mẫu câu.');
      const pool = others(point, ctx.allPoints)
        .filter((p) => p.meaning.trim())
        .map((p) => ({ text: p.meaning.trim(), note: `Đây là ý nghĩa của 「${p.text}」, không phải của 「${pattern}」.` }));
      return build(
        point,
        type,
        ref ? `「${ref.ja}」の「${label}」の意味として最も適切なものはどれですか。` : `「${pattern}」の意味として最も適切なものはどれですか。`,
        ref ? 'Mẫu này có nhiều nghĩa: chọn nghĩa đúng trong câu trên.' : 'Chọn ý nghĩa đúng của mẫu ngữ pháp.',
        point.meaning.trim(),
        pick(point.meaning.trim(), g.meaningWrongs, pool, rng),
        rng,
      );
    }
    case 'g_connection': {
      const cp = g.connectionPractice;
      if (!cp) return skip(point, type, 'Chưa có bài tập về cách kết hợp.');
      return build(
        point,
        type,
        senseMeaning
          ? `Mẫu ngữ pháp 「${label}」 với ý nghĩa «${senseMeaning}»: gắn vào 「${cp.base}」 thì dạng nào đúng?`
          : ref
            ? `「${ref.ja}」と同じ使い方の「${label}」を「${cp.base}」に付けるとき、正しい形はどれですか。`
            : `「${cp.base}」に「${pattern}」を付けるとき、正しい形はどれですか。`,
        senseMeaning ? 'Mẫu này có nhiều nghĩa: chọn dạng kết hợp đúng với nghĩa đã nêu.' : ref ? 'Mẫu này có nhiều nghĩa: chọn dạng kết hợp đúng cho cách dùng như trong câu trên.' : 'Chọn dạng kết hợp đúng.',
        cp.correct,
        pick(cp.correct, cp.wrongs, [], rng, isJapanese),
        rng,
      );
    }
    case 'g_fill': {
      const ex = pickExample(g.examples, rng, (e) => !!e.blank && e.ja.includes(e.blank));
      if (!ex || !ex.blank) return skip(point, type, 'Chưa có câu ví dụ có phần mẫu câu để làm chỗ trống.');
      const view: Word = { ...point, example: { ja: ex.ja, vi: ex.vi, form: ex.blank } };
      return build(
        view,
        type,
        ex.ja.replace(ex.blank, BLANK),
        'Chọn mẫu câu phù hợp nhất điền vào chỗ trống.',
        ex.blank,
        pick(ex.blank, ex.wrongBlanks, [], rng, isJapanese),
        rng,
      );
    }
    case 'g_usage': {
      const withJa = g.examples.filter((e) => e.ja.trim());
      if (withJa.length === 0) return skip(point, type, 'Chưa có câu ví dụ.');
      const ex = withJa[Math.floor(rng() * withJa.length)];
      const view: Word = { ...point, example: { ja: ex.ja, vi: ex.vi, form: ex.blank } };
      const pool = others(point, ctx.allPoints).flatMap((p) => {
        const ja = p.grammar?.examples[0]?.ja;
        return ja ? [{ text: ja, note: `Câu này dùng mẫu 「${p.text}」, không phải 「${pattern}」.` }] : [];
      });
      return build(
        view,
        type,
        senseMeaning
          ? `Mẫu ngữ pháp 「${label}」 với ý nghĩa «${senseMeaning}» phù hợp với câu nào dưới đây?`
          : ref
            ? `「${ref.ja}」と同じ意味・用法の「${label}」を使った文として、最も自然なものはどれですか。`
            : `次のうち、「${pattern}」の使い方として最も自然な文はどれですか。`,
        senseMeaning ? 'Chọn câu dùng mẫu đúng với nghĩa đã nêu, đúng ngữ pháp và tự nhiên nhất.' : ref ? 'Mẫu này có nhiều nghĩa: chọn câu dùng đúng nghĩa như trong câu trên.' : 'Chọn câu dùng mẫu ngữ pháp đúng và tự nhiên nhất.',
        ex.ja,
        pick(ex.ja, g.usageWrongs, pool, rng, isJapanese),
        rng,
      );
    }
    case 'g_compare': {
      const c = g.comparison;
      if (!c) return skip(point, type, 'Chưa có phần so sánh với mẫu gần nghĩa.');
      return build(
        point,
        type,
        ref
          ? `「${ref.ja}」の「${label}」と「${c.other}」の違いとして正しいものはどれですか。`
          : `「${pattern}」と「${c.other}」の違いとして正しいものはどれですか。`,
        ref ? 'Mẫu này có nhiều nghĩa: so sánh cách dùng như trong câu trên.' : 'Chọn mô tả đúng về sự khác nhau giữa hai mẫu.',
        c.correct,
        pick(c.correct, c.wrongs, [], rng),
        rng,
      );
    }
  }
}

export interface GrammarSet {
  questions: Question[];
  skipped: SkippedQuestion[];
}

export function generateGrammarQuiz(
  points: Word[],
  ctx: GrammarCtx,
  types: readonly GrammarQuestionType[] = GRAMMAR_QUESTION_TYPES,
): GrammarSet {
  const questions: Question[] = [];
  const skipped: SkippedQuestion[] = [];
  for (const p of points) {
    for (const t of types) {
      const r = generateGrammarQuestion(t, p, ctx);
      if ('question' in r) questions.push(r.question);
      else skipped.push(r.skipped);
    }
  }
  return { questions: shuffleSpread(questions, (q) => q.wordId, ctx.rng), skipped };
}

/** Luyện lại các câu ngữ pháp mà lần làm gần nhất vẫn sai. */
export function generateGrammarPractice(
  attempts: Attempt[],
  points: Word[],
  ctx: GrammarCtx,
  limit = 20,
): GrammarSet {
  const byId = new Map(points.map((p) => [p.id, p]));
  const questions: Question[] = [];
  const skipped: SkippedQuestion[] = [];
  const wrong = latestWrongAttempts(attempts).filter((a) => a.type.startsWith('g_'));
  for (const a of shuffle(wrong, ctx.rng).slice(0, limit)) {
    const p = byId.get(a.wordId);
    if (!p) continue;
    const r = generateGrammarQuestion(a.type as GrammarQuestionType, p, ctx);
    if ('question' in r) questions.push(r.question);
    else skipped.push(r.skipped);
  }
  return { questions: shuffleSpread(questions, (q) => q.wordId, ctx.rng), skipped };
}
