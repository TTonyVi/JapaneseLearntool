import type { KanjiNote } from '../types';

/** "染=NHIỄM=nhuộm" mỗi dòng một chữ; thêm "?" cuối dòng nếu chưa chắc chắn. */
export function parseKanjiLines(text: string): KanjiNote[] {
  return text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean)
    .flatMap((line) => {
      const unverified = line.endsWith('?') || line.endsWith('？');
      const body = unverified ? line.slice(0, -1) : line;
      const [char, hanViet, ...rest] = body.split(/[=＝]/).map((s) => s.trim());
      if (!char || !hanViet) return [];
      const meaning = rest.join('=').trim();
      return [{ char, hanViet, meaning: meaning || undefined, unverified: unverified || undefined }];
    });
}

export function formatKanjiLines(kanji: KanjiNote[]): string {
  return kanji
    .map((k) => `${k.char}=${k.hanViet}${k.meaning ? `=${k.meaning}` : ''}${k.unverified ? '?' : ''}`)
    .join('\n');
}

export const splitLines = (s: string): string[] =>
  s
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

