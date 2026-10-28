// Tải JMdict_e (EDRDG, giấy phép CC BY-SA 4.0) và dựng chỉ mục gọn data/jmdict-index.json.
// Chỉ máy chủ API cục bộ đọc chỉ mục này (để loại đáp án nhiễu đồng nghĩa); không gửi dữ liệu của bạn đi đâu.
// Chạy: npm run build:jmdict   (cần mạng một lần; sau đó dùng offline)
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { normalizeGloss } from '../server/jmdict.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(root, 'data');
const gz = path.join(dir, 'JMdict_e.gz');
const out = path.join(dir, 'jmdict-index.json');
const URL_ = 'http://ftp.edrdg.org/pub/Nihongo/JMdict_e.gz';

fs.mkdirSync(dir, { recursive: true });
if (!fs.existsSync(gz)) {
  console.log(`Đang tải ${URL_} …`);
  const res = await fetch(URL_);
  if (!res.ok) throw new Error(`Tải thất bại: HTTP ${res.status}`);
  fs.writeFileSync(gz, Buffer.from(await res.arrayBuffer()));
}
const xml = zlib.gunzipSync(fs.readFileSync(gz)).toString('utf8');
const unescape = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, '&');
const all = (s, tag) => [...s.matchAll(new RegExp(`<${tag}>([^<]*)</${tag}>`, 'g'))].map((m) => unescape(m[1]));

const entries = [];
const idx = {};
for (const m of xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)) {
  const body = m[1];
  const forms = [...all(body, 'keb'), ...all(body, 'reb')];
  const glosses = [...new Set(all(body, 'gloss').map(normalizeGloss).filter(Boolean))].slice(0, 30);
  // xref dạng "漢字・かな・số": lấy phần đầu làm từ liên quan.
  const xrefs = [...new Set(all(body, 'xref').concat(all(body, 'ant')).map((x) => x.split('・')[0]))];
  if (forms.length === 0 || glosses.length === 0) continue;
  const i = entries.length;
  entries.push({ f: forms, g: glosses, x: xrefs });
  for (const f of forms) (idx[f] ??= []).push(i);
}
fs.writeFileSync(out, JSON.stringify({ built: new Date().toISOString(), entries, idx }));
console.log(`Xong: ${entries.length} mục, ${Object.keys(idx).length} cách viết → ${path.relative(root, out)} (${(fs.statSync(out).size / 1e6).toFixed(1)} MB)`);
