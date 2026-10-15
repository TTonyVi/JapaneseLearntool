import type { Word } from '../types';
import { initialSrs } from './srs';
import { newId } from './shuffle';

export function normalizeText(s: string): string {
  return s.normalize('NFKC').trim();
}

/** Tách danh sách từ: xuống dòng, dấu phẩy, 、 ， ; ； tab hoặc khoảng trắng. */
export function parseWordList(input: string): string[] {
  return input
    .split(/[\n\r,\u3001\uff0c;\uff1b\t\u3000 ]+/)
    .map(normalizeText)
    .filter((s) => s.length > 0);
}

export interface DedupeResult {
  fresh: string[];
  duplicatesInInput: string[];
  existing: { text: string; word: Word }[];
}

export function classifyInput(items: string[], existingWords: Word[]): DedupeResult {
  const byText = new Map(existingWords.map((w) => [normalizeText(w.text), w]));
  const seen = new Set<string>();
  const result: DedupeResult = { fresh: [], duplicatesInInput: [], existing: [] };
  for (const raw of items) {
    const t = normalizeText(raw);
    if (!t) continue;
    if (seen.has(t)) {
      result.duplicatesInInput.push(t);
      continue;
    }
    seen.add(t);
    const found = byText.get(t);
    if (found) result.existing.push({ text: t, word: found });
    else result.fresh.push(t);
  }
  return result;
}

export function createWord(text: string, now: Date = new Date(), partial: Partial<Word> = {}): Word {
  const iso = now.toISOString();
  return {
    id: newId(),
    text: normalizeText(text),
    reading: '',
    meaning: '',
    kanji: [],
    example: { ja: '', vi: '' },
    note: '',
    level: 'unverified',
    favorite: false,
    meaningDistractors: [],
    readingDistractors: [],
    fillDistractors: [],
    wrongExamples: [],
    createdAt: iso,
    updatedAt: iso,
    srs: initialSrs(),
    ...partial,
  };
}

export function matchesSearch(w: Word, query: string): boolean {
  const q = normalizeText(query).toLowerCase();
  if (!q) return true;
  return [w.text, w.reading, w.meaning, w.note].some((f) => f.toLowerCase().includes(q));
}
