import type { Word } from '../types';
import type { N2GrammarSeed } from '../data/n2Grammar';
import { createGrammarPoint, syncGrammarWord } from './grammar';
import { normalizeText } from './words';

/** Chuẩn hóa mọi chuỗi trong đối tượng về NFC (lỗi dấu tiếng Việt bị tách rời). */
function nfc<T>(v: T): T {
  if (typeof v === 'string') return v.normalize('NFC') as T;
  if (Array.isArray(v)) return v.map(nfc) as T;
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, nfc(x)])) as T;
  return v;
}

/** Chuyển một mẫu trong bộ N2 có sẵn thành thẻ ngữ pháp (nội dung nhập tay, không phải AI). */
export function seedToWord(seed: N2GrammarSeed, now: Date = new Date()): Word {
  const iso = now.toISOString();
  return syncGrammarWord(
    createGrammarPoint(seed.text, now, {
      meaning: seed.meaning,
      note: seed.note,
      level: seed.level,
      grammar: { ...structuredClone(seed.grammar), lesson: seed.lesson },
      source: 'manual',
      generationStatus: 'manual',
      contentUpdatedAt: iso,
    }),
  );
}

/**
 * Chỉ nạp mẫu chưa có (so theo tên mẫu), không bao giờ ghi đè nội dung người dùng đã có.
 * Mẫu đã có nhưng chưa ghi bài thì chỉ được bổ sung thông tin bài (`tagged`).
 */
export function planSeedImport(
  seeds: N2GrammarSeed[],
  existing: Word[],
  now: Date = new Date(),
): { fresh: Word[]; skipped: number; tagged: Word[] } {
  const byText = new Map(existing.map((w) => [normalizeText(w.text), w]));
  const fresh: Word[] = [];
  const tagged: Word[] = [];
  for (const s of seeds) {
    const key = normalizeText(s.text);
    const legacy = s.legacyText ? byText.get(normalizeText(s.legacyText)) : undefined;
    const have = byText.get(key) ?? legacy;
    if (!have) fresh.push(seedToWord(s, now));
    else if (legacy && !byText.has(key) && legacy.kind === 'grammar' && legacy.grammar) {
      // Mẫu nạp từ bản cũ có tên kèm nghĩa: đổi sang tên mới để không lộ đáp án câu hỏi ý nghĩa.
      const g = { ...legacy.grammar, lesson: legacy.grammar.lesson ?? s.lesson, showcase: legacy.grammar.showcase ?? s.grammar.showcase };
      tagged.push(nfc({ ...legacy, text: s.text, grammar: g }));
    } else if (have.kind === 'grammar' && have.grammar && (!have.grammar.lesson || !have.grammar.showcase)) {
      // Chỉ bổ sung bài và ví dụ minh họa; chuẩn hóa Unicode (NFC) để chữ có dấu hiển thị đúng. Nội dung giữ nguyên.
      tagged.push(
        nfc({ ...have, grammar: { ...have.grammar, lesson: have.grammar.lesson ?? s.lesson, showcase: have.grammar.showcase ?? s.grammar.showcase } }),
      );
    }
  }
  return { fresh, skipped: seeds.length - fresh.length, tagged };
}
