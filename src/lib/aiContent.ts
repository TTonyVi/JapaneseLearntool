import type { JlptLevel, KanjiNote, Sense, Word } from '../types';
import { normalizeText } from './words';
import { matchesScript } from './script';

/** Các loại câu hỏi mà nhà cung cấp AI phải trả về, mỗi loại đúng một lần. */
export const AI_QUESTION_TYPES = ['meaning', 'kanji', 'reading', 'fill', 'usage'] as const;
export type AiQuestionType = (typeof AI_QUESTION_TYPES)[number];

export interface AiQuestion {
  type: AiQuestionType;
  questionText: string;
  options: { id: string; text: string }[];
  correctOptionId: string;
  explanationVi: string;
}

export interface AiContent {
  word: string;
  readingHiragana: string;
  vietnameseMeaning: string;
  kanjiNotes: KanjiNote[];
  jlptLevel: JlptLevel;
  jlptLevelVerified: boolean;
  exampleSentenceJa: string;
  exampleSentenceVi: string;
  exampleFormInSentence?: string;
  usageNoteVi: string;
  /** Các nghĩa phụ (từ nhiều nghĩa), mỗi nghĩa có câu ví dụ và đáp án nhiễu riêng. Rỗng nếu chỉ một nghĩa. */
  extraSenses: Sense[];
  /** Từ đồng nghĩa (tùy chọn: không phải từ nào cũng có) và các từ gây nhầm. */
  synonym?: string;
  synonymReading?: string;
  synonymMeaning?: string;
  wrongSynonyms: string[];
  questions: AiQuestion[];
  generationStatus: 'generated' | 'needs_review';
}

export type AiValidation = { ok: true; content: AiContent } | { ok: false; errors: string[] };

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const text = (v: unknown): string => (typeof v === 'string' ? v.trim() : '');
const strings = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').map((x) => x.trim()).filter(Boolean) : [];
/** Mỗi từ giữ tối đa 2 nghĩa thông dụng nhất: nghĩa chính + 1 nghĩa phụ. */
export const MAX_EXTRA_SENSES = 1;

const PARTICLES = new Set('はがをにでとものへやか'.split(''));
const HIRAGANA_CHAR = /[ぁ-ゟ]/;

/**
 * Xác định dạng của từ xuất hiện trong câu ví dụ.
 * - Nếu câu chứa dạng AI khai báo hoặc chính từ (dạng từ điển) thì dùng luôn.
 * - Nếu không (từ đã chia, vd. 述べる → 述べた), suy ra từ gốc từ: gốc + chuỗi hiragana chia động từ theo sau
 *   (dừng trước trợ từ). Câu ví dụ không cần ở dạng từ điển.
 */
export function resolveForm(sentence: string, word: string, declared?: string): { ok: true; form?: string } | { ok: false } {
  if (declared && sentence.includes(declared)) return { ok: true, form: declared };
  if (sentence.includes(word)) return { ok: true, form: undefined };
  const stem = /[ぁ-ゟ]$/.test(word) && word.length >= 2 ? word.slice(0, -1) : '';
  if (stem && (stem.length >= 2 || !HIRAGANA_CHAR.test(stem))) {
    const at = sentence.indexOf(stem);
    if (at >= 0) {
      let end = at + stem.length;
      while (end < sentence.length && end - (at + stem.length) < 5 && HIRAGANA_CHAR.test(sentence[end]) && !PARTICLES.has(sentence[end])) end++;
      return { ok: true, form: sentence.slice(at, end) };
    }
  }
  return { ok: false };
}

const HIRAGANA = /^[ぁ-ゟー]+$/;
const JAPANESE_CHAR = /[぀-ヿ一-鿿]/;
const LEVELS: JlptLevel[] = ['N1', 'N2', 'N3', 'N4', 'N5'];

/**
 * Kiểm tra một mục do AI trả về. Kết quả AI được coi là dữ liệu không đáng tin:
 * mọi trường đều được kiểm tra, không dùng eval, không lưu nếu có lỗi.
 */
export function validateAiItem(raw: unknown, expectedWord: string): AiValidation {
  const errors: string[] = [];
  if (!isObj(raw)) return { ok: false, errors: ['Mục dữ liệu không phải đối tượng.'] };

  const word = normalizeText(text(raw.word));
  if (word !== normalizeText(expectedWord)) {
    errors.push(`Trường "word" (${word || 'trống'}) không khớp với từ được yêu cầu (${expectedWord}).`);
  }

  const reading = text(raw.readingHiragana);
  if (!reading) errors.push('Thiếu "readingHiragana".');
  else if (!HIRAGANA.test(reading)) errors.push(`"readingHiragana" phải là hiragana: ${reading}.`);

  const meaning = text(raw.vietnameseMeaning);
  if (!meaning) errors.push('Thiếu "vietnameseMeaning".');

  const exJa = text(raw.exampleSentenceJa);
  const exVi = text(raw.exampleSentenceVi);
  let form = text(raw.exampleFormInSentence) || undefined;
  if (!exJa || !JAPANESE_CHAR.test(exJa)) errors.push('"exampleSentenceJa" trống hoặc không phải tiếng Nhật.');
  else {
    const r = resolveForm(exJa, expectedWord, form);
    if (!r.ok) errors.push(`Câu ví dụ không chứa từ 「${expectedWord}」 hoặc dạng chia của nó.`);
    else form = r.form;
  }
  if (!exVi) errors.push('Thiếu "exampleSentenceVi".');

  const usage = text(raw.usageNoteVi);
  if (!usage) errors.push('Thiếu "usageNoteVi".');

  const extraSenses: Sense[] = [];
  if (raw.extraSenses !== undefined && raw.extraSenses !== null) {
    if (!Array.isArray(raw.extraSenses)) errors.push('"extraSenses" phải là mảng.');
    else {
      const seenMeanings = new Set([meaning]);
      const seenExamples = new Set([exJa]);
      // Mô hình xếp nghĩa phổ biến lên trước: nếu trả về thừa thì chỉ giữ nghĩa phụ đầu tiên, bỏ phần ít dùng.
      raw.extraSenses.slice(0, MAX_EXTRA_SENSES).forEach((x, i) => {
        const where = `extraSenses[${i}]`;
        if (!isObj(x)) return errors.push(`${where} không phải đối tượng.`);
        const m = text(x.vietnameseMeaning);
        const ja = text(x.exampleSentenceJa);
        const vi = text(x.exampleSentenceVi);
        const declaredForm = text(x.exampleFormInSentence) || undefined;
        if (!m || !ja || !vi) return errors.push(`${where}: thiếu nghĩa, câu ví dụ hoặc bản dịch.`);
        if (!JAPANESE_CHAR.test(ja)) return errors.push(`${where}: câu ví dụ không phải tiếng Nhật.`);
        const resolved = resolveForm(ja, expectedWord, declaredForm);
        if (!resolved.ok) return errors.push(`${where}: câu ví dụ không chứa từ 「${expectedWord}」 hoặc dạng chia của nó.`);
        const f = resolved.form;
        if (seenMeanings.has(m) || seenExamples.has(ja)) return errors.push(`${where}: trùng nghĩa hoặc câu ví dụ với nghĩa khác.`);
        seenMeanings.add(m);
        seenExamples.add(ja);
        extraSenses.push({
          meaning: m,
          example: { ja, vi, form: f },
          note: text(x.usageNoteVi),
          meaningDistractors: strings(x.wrongMeanings).filter((t) => !JAPANESE_CHAR.test(t)),
          // Đáp án nhiễu của điền từ / cách dùng chỉ nhận tiếng Nhật.
          fillDistractors: strings(x.wrongFillOptions).filter((t) => JAPANESE_CHAR.test(t) && (!f || matchesScript(f, t))),
          wrongExamples: strings(x.wrongUsageSentences).filter((t) => JAPANESE_CHAR.test(t)),
        });
      });
    }
  }

  // Từ đồng nghĩa là tùy chọn; nếu AI không chắc thì bỏ trống, không bịa.
  let synonym = normalizeText(text(raw.synonymJa)) || undefined;
  if (synonym && (!JAPANESE_CHAR.test(synonym) || synonym === normalizeText(expectedWord))) synonym = undefined;
  const wrongSynonyms = synonym
    ? [...new Set(strings(raw.wrongSynonyms).slice(0, 6).map(normalizeText))]
        .filter((t) => JAPANESE_CHAR.test(t) && t !== synonym && t !== normalizeText(expectedWord))
        .slice(0, 3)
    : [];

  const synReading = synonym ? text(raw.synonymReading) : '';
  const synonymReading = HIRAGANA.test(synReading) ? synReading : undefined;
  const synonymMeaning = synonym ? text(raw.synonymMeaningVi) || undefined : undefined;

  const kanjiNotes: KanjiNote[] = [];
  if (!Array.isArray(raw.kanjiNotes)) errors.push('"kanjiNotes" phải là mảng.');
  else {
    raw.kanjiNotes.forEach((k, i) => {
      if (!isObj(k) || !text(k.kanji) || !text(k.hanViet)) {
        errors.push(`kanjiNotes[${i}] thiếu "kanji" hoặc "hanViet".`);
        return;
      }
      kanjiNotes.push({
        char: text(k.kanji),
        hanViet: text(k.hanViet),
        meaning: text(k.meaningVi) || undefined,
        unverified: k.verified === true ? undefined : true,
      });
    });
  }

  const questions: AiQuestion[] = [];
  if (!Array.isArray(raw.questions)) errors.push('"questions" phải là mảng.');
  else {
    raw.questions.forEach((q, i) => {
      const where = `questions[${i}]`;
      if (!isObj(q)) return errors.push(`${where} không phải đối tượng.`);
      const type = AI_QUESTION_TYPES.find((t) => t === q.type);
      if (!type) return errors.push(`${where}: loại câu hỏi không hợp lệ.`);
      const opts = Array.isArray(q.options) ? q.options : [];
      const options = opts.filter(isObj).map((o) => ({ id: text(o.id), text: text(o.text) }));
      const problems: string[] = [];
      if (!text(q.questionText)) problems.push('thiếu "questionText"');
      if (options.length < 3 || options.length > 6 || options.length !== opts.length) problems.push('số đáp án phải từ 3 đến 6');
      if (options.some((o) => !o.id || !o.text)) problems.push('có đáp án trống');
      if (new Set(options.map((o) => o.id)).size !== options.length) problems.push('ID đáp án bị trùng');
      if (new Set(options.map((o) => o.text)).size !== options.length) problems.push('nội dung đáp án bị trùng');
      if (!options.some((o) => o.id === text(q.correctOptionId))) problems.push('"correctOptionId" không trỏ tới đáp án nào');
      if ((type === 'reading' || type === 'fill' || type === 'usage') && options.some((o) => !JAPANESE_CHAR.test(o.text))) {
        problems.push('mọi đáp án phải là tiếng Nhật (không dùng tiếng Việt)');
      }
      if (type === 'meaning' && options.some((o) => JAPANESE_CHAR.test(o.text))) {
        problems.push('mọi đáp án nghĩa phải là tiếng Việt (không dùng định nghĩa tiếng Nhật)');
      }
      if (!text(q.explanationVi)) problems.push('thiếu "explanationVi"');
      if (problems.length) return errors.push(`${where} (${type}): ${problems.join('; ')}.`);
      questions.push({
        type,
        questionText: text(q.questionText),
        options,
        correctOptionId: text(q.correctOptionId),
        explanationVi: text(q.explanationVi),
      });
    });
    for (const t of AI_QUESTION_TYPES) {
      const n = questions.filter((q) => q.type === t).length;
      if (n !== 1 && !errors.some((e) => e.includes(`(${t})`))) errors.push(`Loại câu hỏi "${t}" xuất hiện ${n} lần (cần đúng 1).`);
    }
  }

  if (errors.length > 0) return { ok: false, errors };

  const verified = raw.jlptLevelVerified === true;
  const level = LEVELS.find((l) => l === raw.jlptLevel) ?? 'unverified';
  return {
    ok: true,
    content: {
      word,
      readingHiragana: reading,
      vietnameseMeaning: meaning,
      kanjiNotes,
      jlptLevel: verified ? level : 'unverified',
      jlptLevelVerified: verified,
      exampleSentenceJa: exJa,
      exampleSentenceVi: exVi,
      exampleFormInSentence: form,
      usageNoteVi: usage,
      extraSenses,
      synonym,
      synonymReading,
      synonymMeaning,
      wrongSynonyms,
      questions,
      generationStatus: verified && kanjiNotes.every((k) => !k.unverified) ? 'generated' : 'needs_review',
    },
  };
}

export interface AiMeta {
  provider: string;
  model: string;
}

const wrongOptions = (c: AiContent, type: AiQuestionType): string[] => {
  const q = c.questions.find((x) => x.type === type);
  const wrong = q ? q.options.filter((o) => o.id !== q.correctOptionId).map((o) => o.text) : [];
  // Câu đọc/điền/cách dùng chỉ nhận đáp án nhiễu tiếng Nhật.
  if (type === 'meaning') return wrong.filter((t) => !JAPANESE_CHAR.test(t));
  if (type === 'fill') {
    const right = q?.options.find((o) => o.id === q.correctOptionId)?.text ?? '';
    // Đáp án nhiễu sai kiểu chữ chỉ bị bỏ đi, không làm hỏng cả từ (câu hỏi được bù từ nguồn khác hoặc báo thiếu).
    return wrong.filter((t) => JAPANESE_CHAR.test(t) && matchesScript(right, t));
  }
  return type === 'kanji' ? wrong : wrong.filter((t) => JAPANESE_CHAR.test(t));
};

/**
 * Gộp nội dung AI vào một từ hiện có. Giữ nguyên id, lịch sử ôn tập, yêu thích.
 * Đáp án sai của AI trở thành đáp án nhiễu được lưu cùng từ để dùng lại offline.
 */
export function applyAiContent(word: Word, c: AiContent, meta: AiMeta, now: Date = new Date()): Word {
  const iso = now.toISOString();
  return {
    ...word,
    reading: c.readingHiragana,
    meaning: c.vietnameseMeaning,
    kanji: c.kanjiNotes,
    level: c.jlptLevel,
    example: { ja: c.exampleSentenceJa, vi: c.exampleSentenceVi, form: c.exampleFormInSentence },
    note: c.usageNoteVi,
    meaningDistractors: wrongOptions(c, 'meaning'),
    readingDistractors: wrongOptions(c, 'reading'),
    fillDistractors: wrongOptions(c, 'fill'),
    wrongExamples: wrongOptions(c, 'usage'),
    senses: c.extraSenses.length > 0 ? c.extraSenses : undefined,
    synonym: c.synonym ?? word.synonym,
    synonymReading: c.synonym ? c.synonymReading : word.synonymReading,
    synonymMeaning: c.synonym ? c.synonymMeaning : word.synonymMeaning,
    synonymDistractors: c.synonym ? c.wrongSynonyms : word.synonymDistractors,
    source: 'ai',
    generationStatus: c.generationStatus,
    provider: meta.provider,
    model: meta.model,
    contentUpdatedAt: iso,
    updatedAt: iso,
  };
}

/** Từ đã có nội dung đủ dùng thì không gọi AI lại trừ khi người dùng chọn "Tạo lại". */
export function hasContent(w: Word): boolean {
  return !!(w.meaning.trim() && w.example.ja.trim());
}
