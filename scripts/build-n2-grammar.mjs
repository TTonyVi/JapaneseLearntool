// Ghép docs/N2_nguphap_anki.txt với phần bổ sung (scripts/n2-grammar/part*.json)
// và sinh src/data/n2Grammar.ts. Chạy: node scripts/build-n2-grammar.mjs
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const dir = join(root, 'scripts', 'n2-grammar');
const JP = /[぀-ヿ一-鿿]/;
const errors = [];
const err = (id, m) => errors.push(`${id}: ${m}`);

const supp = {};
for (const f of readdirSync(dir).filter((n) => /^part\d+\.json$/.test(n)).sort()) {
  Object.assign(supp, JSON.parse(readFileSync(join(dir, f), 'utf8')));
}

const showcase = JSON.parse(readFileSync(join(dir, 'showcase.json'), 'utf8'));

const lines = readFileSync(join(root, 'docs', 'N2_nguphap_anki.txt'), 'utf8').split(/\r?\n/).filter((l) => l && !l.startsWith('#'));
const rows = lines.map((l) => {
  const c = l.split('\t');
  return { id: c[0], pattern: c[1].trim(), connection: c[3].trim(), meaning: c[4].trim(), ja: c[5].trim(), vi: c[6].trim(), note: c[7].trim(), lesson: (c[9] ?? '').trim() };
});

const dupCount = new Map();
rows.forEach((r) => dupCount.set(r.pattern, (dupCount.get(r.pattern) ?? 0) + 1));

const need = (id, cond, m) => { if (!cond) err(id, m); };
const distinct3 = (a) => Array.isArray(a) && a.length === 3 && new Set(a).size === 3 && a.every((s) => typeof s === 'string' && s.trim());
const clean = (s) => !/[?？]/.test(s);

const out = [];
const seen = new Map();
const seenText = new Set();
for (const r of rows) {
  const s = supp[r.id];
  if (!s) { err(r.id, 'thiếu phần bổ sung'); continue; }
  // Mẫu trùng tên được đánh số ①②… (không dùng mô tả nghĩa để khỏi lộ đáp án câu hỏi ý nghĩa).
  const nth = (seen.get(r.pattern) ?? 0) + 1;
  seen.set(r.pattern, nth);
  const text = dupCount.get(r.pattern) > 1 ? r.pattern + '①②③④⑤'[nth - 1] : r.pattern;
  const legacyText = s.t ? r.pattern + '（' + s.t + '）' : undefined;
  if (seenText.has(text)) err(r.id, `tên mẫu trùng: ${text}`);
  seenText.add(text);

  need(r.id, r.ja.includes(s.b), `chỗ trống "${s.b}" không nằm trong câu gốc`);
  need(r.id, distinct3(s.bw) && s.bw.every((w) => JP.test(w) && w !== s.b), 'bw cần 3 đáp án nhiễu tiếng Nhật khác nhau');
  need(r.id, s.x && s.x.j.includes(s.x.b), 'câu ví dụ thêm: chỗ trống không nằm trong câu');
  need(r.id, s.x && distinct3(s.x.bw) && s.x.bw.every((w) => JP.test(w) && w !== s.x.b), 'x.bw cần 3 đáp án nhiễu');
  need(r.id, distinct3(s.mw), 'mw cần 3 ý nghĩa sai');
  need(r.id, s.c && distinct3(s.c.w) && s.c.w.every((w) => JP.test(w) && w !== s.c.o) && JP.test(s.c.o), 'c không hợp lệ');
  need(r.id, distinct3(s.u) && s.u.every((w) => JP.test(w)) && !s.u.includes(r.ja) && !s.u.includes(s.x?.j), 'u cần 3 câu sai tiếng Nhật');
  need(r.id, s.s && s.s.o && s.s.k && distinct3(s.s.w) && !s.s.w.includes(s.s.k), 's không hợp lệ');
  need(r.id, Array.isArray(s.sim), 'sim phải là mảng');
  const all = [s.bw, s.x?.bw, s.c?.w, s.u, s.mw, s.s?.w].flat().filter(Boolean).concat([s.c?.o, s.s?.k]);
  all.forEach((v) => need(r.id, clean(v), `chứa dấu hỏi lạ: ${v}`));

  const sc = showcase[r.id];
  need(r.id, sc && sc.j.includes(sc.f) && sc.v, 'thiếu hoặc sai câu ví dụ minh họa (showcase)');

  out.push({
    id: r.id,
    lesson: r.lesson.replace(/^.*Bai_/, 'Bài '),
    text,
    legacyText,
    meaning: r.meaning,
    note: r.note,
    level: 'N2',
    grammar: {
      connection: r.connection,
      examples: [
        { ja: r.ja, vi: r.vi, blank: s.b, wrongBlanks: s.bw },
        { ja: s.x.j, vi: s.x.v, blank: s.x.b, wrongBlanks: s.x.bw },
      ],
      meaningWrongs: s.mw,
      connectionPractice: { base: s.c.base, correct: s.c.o, wrongs: s.c.w },
      usageWrongs: s.u,
      comparison: { other: s.s.o, correct: s.s.k, wrongs: s.s.w },
      similar: s.sim,
      showcase: sc ? { ja: sc.j, vi: sc.v, form: sc.f } : undefined,
    },
  });
}
Object.keys(supp).forEach((id) => { if (!rows.some((r) => r.id === id)) err(id, 'có trong phần bổ sung nhưng không có trong file gốc'); });

if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} lỗi`);
  process.exit(1);
}

const header = `// Tự sinh bởi scripts/build-n2-grammar.mjs từ docs/N2_nguphap_anki.txt + scripts/n2-grammar/*.json. Đừng sửa tay.\n`;
const body = `import type { GrammarData, JlptLevel } from '../types';\n\nexport interface N2GrammarSeed {\n  id: string;\n  lesson: string;\n  text: string;\n  /** Tên cũ (kèm ghi chú nghĩa) của bản nạp trước, dùng để đổi tên mẫu đã nạp. */\n  legacyText?: string;\n  meaning: string;\n  note: string;\n  level: JlptLevel;\n  grammar: GrammarData;\n}\n\nexport const N2_GRAMMAR: N2GrammarSeed[] = ${JSON.stringify(out, null, 1).normalize('NFC')};\n`;
writeFileSync(join(root, 'src', 'data', 'n2Grammar.ts'), header + body);
console.log(`OK: ${out.length} mẫu`);
