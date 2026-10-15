/** Chuẩn hóa để so sánh cách đọc: NFKC, bỏ khoảng trắng/ngoặc, đổi katakana sang hiragana. */
export function normalizeKana(s: string): string {
  return s
    .normalize('NFKC')
    .replace(/[\s「」『』()（）]/g, '')
    .replace(/[ァ-ヶ]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0x60))
    .trim();
}

export function isReadingCorrect(typed: string, correct: string): boolean {
  const t = normalizeKana(typed);
  return t.length > 0 && t === normalizeKana(correct);
}
