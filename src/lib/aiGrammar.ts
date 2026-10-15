import type { GrammarData, GrammarExample, JlptLevel, Word } from '../types';
import { syncGrammarWord } from './grammar';

export interface AiGrammarContent {
  pattern: string;
  meaning: string;
  usage: string;
  level: JlptLevel;
  levelVerified: boolean;
  grammar: GrammarData;
}

export type AiGrammarValidation = { ok: true; content: AiGrammarContent } | { ok: false; errors: string[] };

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const text = (v: unknown): string => (typeof v === 'string' ? v.trim() : '');
const strings = (v: unknown): string[] =>
  Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').map((x) => x.trim()).filter(Boolean) : [];
const JAPANESE = /[぀-ヿ一-鿿]/;
const LEVELS: JlptLevel[] = ['N1', 'N2', 'N3', 'N4', 'N5'];

/** Bỏ ký hiệu 〜/~ và khoảng trắng để so khớp mẫu câu AI trả về với mẫu được yêu cầu. */
export const normalizePattern = (s: string): string => s.normalize('NFKC').replace(/[〜~～\s]/g, '');

/**
 * Kiểm tra nội dung ngữ pháp do AI trả về (dữ liệu không đáng tin): đủ trường, đúng kiểu,
 * ví dụ chứa phần mẫu câu để làm chỗ trống, đáp án nhiễu là tiếng Nhật (ở câu điền/kết hợp/cách dùng), không trùng.
 */
export function validateAiGrammar(raw: unknown, expectedPattern: string): AiGrammarValidation {
  const errors: string[] = [];
  if (!isObj(raw)) return { ok: false, errors: ['Mục dữ liệu không phải đối tượng.'] };

  const pattern = text(raw.pattern);
  if (normalizePattern(pattern) !== normalizePattern(expectedPattern)) {
    errors.push(`Trường "pattern" (${pattern || 'trống'}) không khớp với mẫu câu được yêu cầu (${expectedPattern}).`);
  }
  const meaning = text(raw.meaningVi);
  if (!meaning) errors.push('Thiếu "meaningVi".');
  const connection = text(raw.connectionVi);
  if (!connection) errors.push('Thiếu "connectionVi".');
  const usage = text(raw.usageVi);
  if (!usage) errors.push('Thiếu "usageVi".');

  const examples: GrammarExample[] = [];
  if (!Array.isArray(raw.examples) || raw.examples.length === 0) errors.push('Cần ít nhất một câu ví dụ.');
  else if (raw.examples.length > 4) errors.push('Tối đa 4 câu ví dụ.');
  else {
    raw.examples.forEach((e, i) => {
      const where = `examples[${i}]`;
      if (!isObj(e)) return errors.push(`${where} không phải đối tượng.`);
      const ja = text(e.ja);
      const vi = text(e.vi);
      const blank = text(e.blank);
      const wrongBlanks = strings(e.wrongBlanks);
      if (!ja || !JAPANESE.test(ja) || !vi) return errors.push(`${where}: thiếu câu tiếng Nhật hoặc bản dịch.`);
      if (!blank || !ja.includes(blank)) return errors.push(`${where}: "blank" phải là đoạn xuất hiện nguyên văn trong câu.`);
      const wrongs = wrongBlanks.filter((w) => w !== blank && JAPANESE.test(w));
      if (new Set(wrongs).size < 3) return errors.push(`${where}: cần ít nhất 3 đáp án sai khác nhau (tiếng Nhật) cho chỗ trống.`);
      examples.push({ ja, vi, blank, wrongBlanks: [...new Set(wrongs)].slice(0, 5) });
    });
  }

  const meaningWrongs = strings(raw.meaningWrongs).filter((m) => m !== meaning);
  if (new Set(meaningWrongs).size < 3) errors.push('Cần ít nhất 3 nghĩa sai khác nhau ("meaningWrongs").');

  let connectionPractice: GrammarData['connectionPractice'];
  if (isObj(raw.connectionPractice)) {
    const cp = raw.connectionPractice;
    const base = text(cp.base);
    const correct = text(cp.correct);
    const wrongs = strings(cp.wrongs).filter((w) => w !== correct && JAPANESE.test(w));
    if (!base || !correct || !JAPANESE.test(correct)) errors.push('"connectionPractice" thiếu base/correct.');
    else if (new Set(wrongs).size < 3) errors.push('"connectionPractice" cần ít nhất 3 dạng sai khác nhau.');
    else connectionPractice = { base, correct, wrongs: [...new Set(wrongs)] };
  } else errors.push('Thiếu "connectionPractice".');

  const usageWrongs = strings(raw.usageWrongs).filter((s) => JAPANESE.test(s) && !examples.some((e) => e.ja === s));
  if (new Set(usageWrongs).size < 3) errors.push('Cần ít nhất 3 câu dùng sai bằng tiếng Nhật ("usageWrongs").');

  let comparison: GrammarData['comparison'];
  if (isObj(raw.comparison)) {
    const c = raw.comparison;
    const other = text(c.other);
    const correct = text(c.correct);
    const wrongs = strings(c.wrongs).filter((w) => w !== correct);
    if (other && correct && new Set(wrongs).size >= 3) comparison = { other, correct, wrongs: [...new Set(wrongs)] };
  }

  if (errors.length > 0) return { ok: false, errors };

  const verified = raw.jlptLevelVerified === true;
  const level = LEVELS.find((l) => l === raw.jlptLevel);
  const grammar: GrammarData = {
    connection,
    examples,
    meaningWrongs: [...new Set(meaningWrongs)],
    connectionPractice,
    usageWrongs: [...new Set(usageWrongs)],
    comparison,
    similar: strings(raw.similarPatterns),
  };
  return {
    ok: true,
    content: { pattern, meaning, usage, level: verified && level ? level : 'unverified', levelVerified: verified, grammar },
  };
}

/** Gộp nội dung AI vào một mẫu ngữ pháp hiện có; giữ id, lịch sử ôn tập, yêu thích. */
export function applyAiGrammar(word: Word, c: AiGrammarContent, meta: { provider: string; model: string }, now: Date = new Date()): Word {
  const iso = now.toISOString();
  return syncGrammarWord({
    ...word,
    kind: 'grammar',
    meaning: c.meaning,
    note: c.usage,
    level: c.level,
    grammar: c.grammar,
    source: 'ai',
    generationStatus: c.levelVerified ? 'generated' : 'needs_review',
    provider: meta.provider,
    model: meta.model,
    contentUpdatedAt: iso,
    updatedAt: iso,
  });
}

