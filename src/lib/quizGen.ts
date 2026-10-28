import type { Attempt, Question, QuestionType, QuizMode, Sense, SkippedQuestion, VocabQuestionType, Word } from '../types';
import { QUESTION_TYPES } from '../types';
import { shuffle, shuffleSpread, type Rng } from './shuffle';
import { matchesScript } from './script';

/** Đáp án nhiễu Hán Việt dự phòng khi chưa có đủ dữ liệu từ các từ khác. */
const HAN_VIET_POOL = [
  'THỦ', 'PHỐI', 'KỲ', 'DIÊN', 'VÔ', 'HƯỚNG', 'CHẤN', 'KHỐNG', 'ĐÀO', 'NHIỄM',
  'KIẾN', 'TƯƠNG', 'BIẾN', 'ĐẠO', 'LẬP', 'HÀNH', 'TÂM', 'THỜI', 'QUAN', 'TÂN',
];

const BLANK = '＿＿＿';
const DISTRACTOR_COUNT = 3;
const JAPANESE = /[぀-ヿ一-鿿]/;
const isJapanese = (t: string) => JAPANESE.test(t);

export interface GenContext {
  allWords: Word[];
  mode: QuizMode;
  rng: Rng;
}

export type GenResult = { question: Question } | { skipped: SkippedQuestion };

interface Candidate {
  text: string;
  note?: string;
}

function skip(word: Word, type: QuestionType, reason: string, fixable = true): GenResult {
  return { skipped: { wordId: word.id, wordText: word.text, type, reason, fixable } };
}

function pickDistractors(
  correct: string,
  manual: string[],
  pool: Candidate[],
  rng: Rng,
  accept: (t: string) => boolean = () => true,
): Candidate[] {
  const seen = new Set<string>([correct]);
  const out: Candidate[] = [];
  const consider = (c: Candidate) => {
    const t = c.text.trim();
    if (!t || seen.has(t) || out.length >= DISTRACTOR_COUNT || !accept(t)) return;
    seen.add(t);
    out.push({ ...c, text: t });
  };
  manual.forEach((m) => consider({ text: m }));
  shuffle(pool, rng).forEach(consider);
  return out;
}

function finish(
  word: Word,
  type: QuestionType,
  prompt: string,
  promptSub: string | undefined,
  correct: string,
  distractors: Candidate[],
  rng: Rng,
): GenResult {
  if (distractors.length < DISTRACTOR_COUNT) {
    const need = DISTRACTOR_COUNT - distractors.length;
    return skip(
      word,
      type,
      `Chưa đủ đáp án nhiễu (còn thiếu ${need}). Hãy thêm đáp án nhiễu cho từ này hoặc thêm từ vựng khác.`,
    );
  }
  const all: Candidate[] = [{ text: correct }, ...distractors];
  const shuffled = shuffle(all, rng);
  return {
    question: {
      id: '',
      wordId: word.id,
      type,
      prompt,
      promptSub,
      options: shuffled.map((c) => c.text),
      correctIndex: shuffled.findIndex((c) => c.text === correct),
      optionNotes: shuffled.map((c) => c.note),
      word,
    },
  };
}

const others = (word: Word, all: Word[]) => all.filter((w) => w.id !== word.id);

const primarySense = (w: Word): Sense => ({
  meaning: w.meaning,
  example: w.example,
  note: w.note,
  meaningDistractors: w.meaningDistractors,
  fillDistractors: w.fillDistractors,
  wrongExamples: w.wrongExamples,
});

/**
 * Với từ nhiều nghĩa: bốc ngẫu nhiên một nghĩa và trả về "bản nhìn" của từ chỉ chứa nghĩa đó
 * (nghĩa, ví dụ, ghi chú, đáp án nhiễu). `senses` của bản nhìn là các nghĩa còn lại, dùng để loại
 * khỏi đáp án nhiễu và hiện ở phần giải thích. Từ một nghĩa được trả về nguyên vẹn.
 */
export function pickSense(word: Word, rng: Rng): Word {
  const extra = (word.senses ?? []).filter((s) => s.meaning.trim() && s.example.ja.trim());
  if (extra.length === 0) return word;
  const all = [primarySense(word), ...extra];
  const i = Math.floor(rng() * all.length);
  const chosen = all[i];
  return {
    ...word,
    meaning: chosen.meaning,
    example: chosen.example,
    note: chosen.note,
    meaningDistractors: chosen.meaningDistractors,
    fillDistractors: chosen.fillDistractors,
    wrongExamples: chosen.wrongExamples,
    senses: all.filter((_, k) => k !== i),
  };
}

function genMeaning(word: Word, ctx: GenContext): GenResult {
  if (!word.meaning.trim()) return skip(word, 'meaning', 'Chưa có nghĩa tiếng Việt.');
  const pool = others(word, ctx.allWords)
    .filter((w) => w.meaning.trim())
    .map((w) => ({ text: w.meaning.trim(), note: `Đây là nghĩa của 「${w.text}」, không phải của 「${word.text}」.` }));
  const otherMeanings = new Set((word.senses ?? []).map((s) => s.meaning.trim()));
  // Nghĩa tiếng Việt thì đáp án nhiễu cũng phải là tiếng Việt (không lẫn định nghĩa tiếng Nhật).
  const correctIsJa = isJapanese(word.meaning);
  const d = pickDistractors(
    word.meaning.trim(),
    word.meaningDistractors,
    pool,
    ctx.rng,
    (t) => !otherMeanings.has(t) && isJapanese(t) === correctIsJa,
  );
  const form = word.example.form?.trim() || word.text;
  // Từ nhiều nghĩa luôn hỏi theo ngữ cảnh câu ví dụ để câu hỏi không mơ hồ.
  const inContext = (ctx.mode === 'practical' || otherMeanings.size > 0) && word.example.ja.includes(form);
  return finish(
    word,
    'meaning',
    inContext ? `「${word.example.ja}」` : `「${word.text}」の意味として最も適切なものはどれですか。`,
    inContext ? `Trong câu này, 「${form}」 có nghĩa gần nhất là gì?` : 'Chọn nghĩa tiếng Việt phù hợp nhất.',
    word.meaning.trim(),
    d,
    ctx.rng,
  );
}

function genKanji(word: Word, ctx: GenContext): GenResult {
  const note = word.kanji.find((k) => k.hanViet.trim() && word.text.includes(k.char));
  if (!note) {
    const hasKanji = /[一-鿿]/.test(word.text);
    return skip(
      word,
      'kanji',
      hasKanji ? 'Chưa có ghi chú Hán Việt cho kanji trong từ này.' : 'Từ không có kanji nên không áp dụng câu hỏi Hán Việt.',
      hasKanji,
    );
  }
  const correct = note.hanViet.trim();
  const pool: Candidate[] = [
    ...others(word, ctx.allWords).flatMap((w) =>
      w.kanji
        .filter((k) => k.hanViet.trim() && k.char !== note.char)
        .map((k) => ({ text: k.hanViet.trim(), note: `「${k.char}」 mới đọc là ${k.hanViet.trim()}.` })),
    ),
    ...HAN_VIET_POOL.map((t) => ({ text: t })),
  ];
  return finish(
    word,
    'kanji',
    `Chữ Hán 「${note.char}」 trong 「${word.text}」 có âm Hán Việt là gì?`,
    'Lưu ý: âm Hán Việt của một chữ không phải lúc nào cũng là nghĩa của cả từ tiếng Nhật.',
    correct,
    pickDistractors(correct, [], pool, ctx.rng),
    ctx.rng,
  );
}

function genReading(word: Word, ctx: GenContext): GenResult {
  const reading = word.reading.trim();
  if (!reading) return skip(word, 'reading', 'Chưa có cách đọc hiragana.');
  if (reading === word.text) return skip(word, 'reading', 'Từ viết hoàn toàn bằng hiragana nên không cần câu hỏi cách đọc.', false);
  // Câu hỏi dạng gõ: không cần đáp án nhiễu.
  void ctx;
  return {
    question: {
      id: '',
      kind: 'typed',
      wordId: word.id,
      type: 'reading',
      prompt: `「${word.text}」の読み方をひらがなで入力してください。`,
      promptSub: 'Gõ cách đọc bằng hiragana (có thể dùng bộ gõ tiếng Nhật).',
      options: [reading],
      correctIndex: 0,
      optionNotes: [undefined],
      word,
    },
  };
}

function genFill(word: Word, ctx: GenContext): GenResult {
  const ja = word.example.ja.trim();
  if (!ja) return skip(word, 'fill', 'Chưa có câu ví dụ.');
  const form = word.example.form?.trim() || word.text;
  if (!ja.includes(form)) {
    return skip(word, 'fill', `Câu ví dụ không chứa dạng 「${form}」. Hãy sửa câu hoặc điền "Dạng trong câu".`);
  }
  const sentence = ja.replace(form, BLANK);
  const pool: Candidate[] =
    form === word.text
      ? others(word, ctx.allWords).map((w) => ({
          text: w.text,
          note: w.meaning.trim()
            ? `「${w.text}」 nghĩa là «${w.meaning.trim()}», không hợp với ngữ cảnh của câu này.`
            : undefined,
        }))
      : [];
  return finish(
    word,
    'fill',
    sentence,
    ctx.mode === 'practical' && word.example.vi.trim() ? `Nghĩa: ${word.example.vi.trim()}` : 'Chọn từ phù hợp nhất điền vào chỗ trống.',
    form,
    // Đáp án nhiễu viết cùng kiểu chữ với đáp án đúng (không để bản toàn hiragana lộ đáp án).
    pickDistractors(form, word.fillDistractors, pool, ctx.rng, (t) => isJapanese(t) && matchesScript(form, t)),
    ctx.rng,
  );
}

function genSynonym(word: Word, ctx: GenContext): GenResult {
  const syn = word.synonym?.trim();
  if (!syn) return skip(word, 'synonym', 'Chưa có từ đồng nghĩa. Hãy nhập tay hoặc tạo lại bằng AI.');
  // Từ lấy bù từ danh sách của người dùng chỉ được dùng khi chắc chắn không đồng nghĩa: loại từ trùng nghĩa,
  // từ là đồng nghĩa của từ đang hỏi (hoặc ngược lại), và từ có cùng từ đồng nghĩa với nó.
  const related = (w: Word) =>
    w.text === syn ||
    w.synonym?.trim() === word.text ||
    w.synonym?.trim() === syn ||
    (!!w.meaning.trim() && w.meaning.trim() === word.meaning.trim());
  const pool = others(word, ctx.allWords)
    .filter((w) => !related(w))
    .map((w) => ({
      text: w.text,
      note: w.meaning.trim() ? `「${w.text}」 nghĩa là «${w.meaning.trim()}», không đồng nghĩa với 「${word.text}」.` : undefined,
    }));
  return finish(
    word,
    'synonym',
    `「${word.text}」と意味が最も近いものはどれですか。`,
    'Chọn từ đồng nghĩa hoặc gần nghĩa nhất.',
    syn,
    pickDistractors(syn, (word.synonymDistractors ?? []).filter((t) => t !== word.text), pool, ctx.rng, (t) => isJapanese(t) && t !== word.text),
    ctx.rng,
  );
}

function genUsage(word: Word, ctx: GenContext): GenResult {
  const ja = word.example.ja.trim();
  if (!ja) return skip(word, 'usage', 'Chưa có câu ví dụ tự nhiên để làm đáp án đúng.');
  const pool = others(word, ctx.allWords)
    .filter((w) => w.example.ja.trim())
    .map((w) => ({ text: w.example.ja.trim(), note: `Câu này dùng từ 「${w.text}」, không phải 「${word.text}」.` }));
  const vi = word.example.vi.trim();
  const practical = ctx.mode === 'practical' && vi;
  return finish(
    word,
    'usage',
    practical ? `Câu nào diễn đạt đúng tình huống: «${vi}» (dùng 「${word.text}」)?` : `次のうち、「${word.text}」の使い方として最も自然な文はどれですか。`,
    practical ? undefined : 'Chọn câu dùng từ tự nhiên nhất.',
    ja,
    pickDistractors(ja, word.wrongExamples, pool, ctx.rng, isJapanese),
    ctx.rng,
  );
}

export function generateQuestion(type: QuestionType, word: Word, ctx: GenContext): GenResult {
  switch (type) {
    case 'meaning':
      return genMeaning(word, ctx);
    case 'kanji':
      return genKanji(word, ctx);
    case 'reading':
      return genReading(word, ctx);
    case 'fill':
      return genFill(word, ctx);
    case 'usage':
      return genUsage(word, ctx);
    case 'synonym':
      return genSynonym(word, ctx);
    default:
      return skip(word, type, 'Loại câu hỏi ngữ pháp được tạo ở tab Ngữ pháp.', false);
  }
}

export interface GeneratedSet {
  questions: Question[];
  skipped: SkippedQuestion[];
}

/** Sinh đủ 6 loại câu hỏi cho mỗi từ rồi trộn tất cả vào một bộ duy nhất. */
export function generateQuiz(words: Word[], ctx: GenContext, types: readonly VocabQuestionType[] = QUESTION_TYPES): GeneratedSet {
  const questions: Question[] = [];
  const skipped: SkippedQuestion[] = [];
  for (const original of words) {
    const word = pickSense(original, ctx.rng); // một nghĩa ngẫu nhiên cho cả bộ 5 câu của từ
    for (const type of types) {
      const r = generateQuestion(type, word, ctx);
      if ('question' in r) questions.push(r.question);
      else skipped.push(r.skipped);
    }
  }
  return { questions: shuffleSpread(questions, (q) => q.wordId, ctx.rng), skipped };
}

/** Với mỗi (từ, loại câu) lấy lần làm gần nhất; chỉ giữ những lần còn sai. */
export function latestWrongAttempts(attempts: Attempt[]): Attempt[] {
  const latest = new Map<string, Attempt>();
  for (const a of [...attempts].sort((x, y) => x.at.localeCompare(y.at))) {
    latest.set(`${a.wordId}|${a.type}`, a);
  }
  return [...latest.values()].filter((a) => !a.correct);
}

/** Câu hỏi luyện lại: các câu mà lần làm gần nhất vẫn sai. */
export function generatePractice(attempts: Attempt[], allWords: Word[], ctx: GenContext, limit = 20): GeneratedSet {
  const byId = new Map(allWords.map((w) => [w.id, w]));
  const questions: Question[] = [];
  const skipped: SkippedQuestion[] = [];
  for (const a of shuffle(latestWrongAttempts(attempts), ctx.rng).slice(0, limit)) {
    const original = byId.get(a.wordId);
    if (!original) continue;
    const r = generateQuestion(a.type, pickSense(original, ctx.rng), ctx);
    if ('question' in r) questions.push(r.question);
    else skipped.push(r.skipped);
  }
  return { questions: shuffleSpread(questions, (q) => q.wordId, ctx.rng), skipped };
}
