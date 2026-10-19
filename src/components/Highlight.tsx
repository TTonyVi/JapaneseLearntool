import type { Word } from '../types';
import { patternLabel } from '../lib/patternLabel';

const BLANK = '＿＿＿';
const KANJI = /[一-鿿]/;

/** Các dạng của từ cần tô màu trong câu: dạng gốc, dạng đã chia trong ví dụ, và gốc từ (vd. 染み). */
export function highlightTargets(word: Word): string[] {
  const out = new Set<string>();
  const add = (t?: string) => {
    const v = t?.trim();
    if (v) out.add(v);
  };
  add(word.text);
  add(word.example.form);
  if (word.kind === 'grammar') {
    add(patternLabel(word));
    add(word.grammar?.showcase?.form);
  }
  // Gốc từ cho động từ/tính từ đuôi る・う・い…: giúp bắt được dạng chia như 染みて, 至った.
  if (word.text.length >= 2 && /[るうくぐすつぬぶむい]$/.test(word.text)) {
    const stem = word.text.slice(0, -1);
    if (KANJI.test(stem) || stem.length >= 2) add(stem);
  }
  return [...out].sort((a, b) => b.length - a.length);
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Hiển thị văn bản, tô màu từ vựng đích và chỗ trống. React tự escape nội dung. */
export function Highlight({ text, targets }: { text: string; targets: string[] }) {
  const parts = [BLANK, ...targets].map(escapeRe);
  const re = new RegExp(`(${parts.join('|')})`, 'g');
  return (
    <>
      {text.split(re).map((piece, i) => {
        if (piece === BLANK) return <span key={i} className="blank">{BLANK}</span>;
        if (targets.includes(piece)) return <mark key={i} className="target">{piece}</mark>;
        return <span key={i}>{piece}</span>;
      })}
    </>
  );
}
