import { useState } from 'react';
import type { Attempt, GrammarData, GrammarExample, JlptLevel, Word } from '../types';
import { QUESTION_TYPE_LABEL } from '../types';
import { normalizeText } from '../lib/words';
import { splitLines } from '../lib/review';
import { emptyGrammarData, syncGrammarWord } from '../lib/grammar';

const LEVELS: JlptLevel[] = ['unverified', 'N2', 'N3', 'N1', 'N4', 'N5'];

/** Mỗi dòng: câu tiếng Nhật | bản dịch | phần mẫu câu để che (blank) | đáp án sai 1; đáp án sai 2; ... */
export function formatExamples(examples: GrammarExample[]): string {
  return examples.map((e) => [e.ja, e.vi, e.blank ?? '', e.wrongBlanks.join('; ')].join(' | ')).join('\n');
}

export function parseExamples(text: string): GrammarExample[] {
  return splitLines(text).flatMap((line) => {
    const [ja = '', vi = '', blank = '', wrongs = ''] = line.split('|').map((s) => s.trim());
    if (!ja) return [];
    return [
      {
        ja,
        vi,
        blank: blank || undefined,
        wrongBlanks: wrongs.split(/[;；]/).map((s) => s.trim()).filter(Boolean),
      },
    ];
  });
}

interface Props {
  point: Word;
  points: Word[];
  history: Attempt[];
  onSave: (w: Word) => void;
  onCancel: () => void;
}

export function GrammarEditor({ point, points, history, onSave, onCancel }: Props) {
  const g = point.grammar ?? emptyGrammarData();
  const [pattern, setPattern] = useState(point.text);
  const [meaning, setMeaning] = useState(point.meaning);
  const [connection, setConnection] = useState(g.connection);
  const [usage, setUsage] = useState(point.note);
  const [level, setLevel] = useState<JlptLevel>(point.level);
  const [examples, setExamples] = useState(formatExamples(g.examples));
  const [meaningWrongs, setMeaningWrongs] = useState(g.meaningWrongs.join('\n'));
  const [cpBase, setCpBase] = useState(g.connectionPractice?.base ?? '');
  const [cpCorrect, setCpCorrect] = useState(g.connectionPractice?.correct ?? '');
  const [cpWrongs, setCpWrongs] = useState((g.connectionPractice?.wrongs ?? []).join('\n'));
  const [usageWrongs, setUsageWrongs] = useState(g.usageWrongs.join('\n'));
  const [cmpOther, setCmpOther] = useState(g.comparison?.other ?? '');
  const [cmpCorrect, setCmpCorrect] = useState(g.comparison?.correct ?? '');
  const [cmpWrongs, setCmpWrongs] = useState((g.comparison?.wrongs ?? []).join('\n'));
  const [similar, setSimilar] = useState(g.similar.join('\n'));
  const [error, setError] = useState<string | null>(null);

  const save = () => {
    const t = normalizeText(pattern);
    if (!t) return setError('Mẫu câu không được để trống.');
    if (points.some((p) => p.id !== point.id && normalizeText(p.text) === t)) {
      return setError(`「${t}」 đã tồn tại. Hãy mở mục có sẵn để cập nhật.`);
    }
    const parsed = parseExamples(examples);
    const bad = parsed.find((e) => e.blank && !e.ja.includes(e.blank));
    if (bad) return setError(`Phần "blank" phải xuất hiện nguyên văn trong câu: 「${bad.blank}」 không có trong 「${bad.ja}」.`);
    const grammar: GrammarData = {
      connection: connection.trim(),
      examples: parsed,
      meaningWrongs: splitLines(meaningWrongs),
      connectionPractice:
        cpBase.trim() && cpCorrect.trim()
          ? { base: cpBase.trim(), correct: cpCorrect.trim(), wrongs: splitLines(cpWrongs) }
          : undefined,
      usageWrongs: splitLines(usageWrongs),
      comparison:
        cmpOther.trim() && cmpCorrect.trim()
          ? { other: cmpOther.trim(), correct: cmpCorrect.trim(), wrongs: splitLines(cmpWrongs) }
          : undefined,
      similar: splitLines(similar),
      lesson: point.grammar?.lesson,
      showcase: point.grammar?.showcase,
    };
    const now = new Date().toISOString();
    onSave(
      syncGrammarWord({
        ...point,
        kind: 'grammar',
        text: t,
        meaning: meaning.trim(),
        note: usage.trim(),
        level,
        grammar,
        updatedAt: now,
        contentUpdatedAt: now,
        generationStatus: 'manual',
      }),
    );
  };

  return (
    <section className="card" aria-label="Sửa mẫu ngữ pháp">
      <h2>Sửa: <span className="jp">{point.text}</span></h2>
      <div className="grid2">
        <label>Mẫu câu<input value={pattern} onChange={(e) => setPattern(e.target.value)} lang="ja" /></label>
        <label>
          Cấp độ JLPT
          <select value={level} onChange={(e) => setLevel(e.target.value as JlptLevel)}>
            {LEVELS.map((l) => <option key={l} value={l}>{l === 'unverified' ? 'Chưa xác minh' : l}</option>)}
          </select>
        </label>
        <label className="span2">Ý nghĩa (tiếng Việt)<input value={meaning} onChange={(e) => setMeaning(e.target.value)} /></label>
        <label className="span2">
          Cách kết hợp
          <input value={connection} onChange={(e) => setConnection(e.target.value)} placeholder="vd. V-ない (bỏ ない) + ざるを得ない" />
        </label>
        <label className="span2">
          Cách dùng / sắc thái
          <textarea rows={2} value={usage} onChange={(e) => setUsage(e.target.value)} />
        </label>
        <label className="span2">
          Câu ví dụ, mỗi dòng: <code>câu tiếng Nhật | bản dịch | phần mẫu câu (che đi) | sai 1; sai 2; sai 3</code>
          <textarea rows={4} value={examples} onChange={(e) => setExamples(e.target.value)} lang="ja" />
        </label>
      </div>
      <details>
        <summary>Đáp án nhiễu và bài tập (cho các loại câu hỏi)</summary>
        <div className="grid2">
          <label className="span2">Ý nghĩa sai, dễ nhầm (mỗi dòng một ý)<textarea rows={3} value={meaningWrongs} onChange={(e) => setMeaningWrongs(e.target.value)} /></label>
          <label>Kết hợp: từ gốc<input value={cpBase} onChange={(e) => setCpBase(e.target.value)} lang="ja" placeholder="食べる" /></label>
          <label>Kết hợp: dạng đúng<input value={cpCorrect} onChange={(e) => setCpCorrect(e.target.value)} lang="ja" placeholder="食べざるを得ない" /></label>
          <label className="span2">Kết hợp: các dạng sai (mỗi dòng một dạng)<textarea rows={3} value={cpWrongs} onChange={(e) => setCpWrongs(e.target.value)} lang="ja" /></label>
          <label className="span2">Câu dùng sai (mỗi dòng một câu tiếng Nhật)<textarea rows={3} value={usageWrongs} onChange={(e) => setUsageWrongs(e.target.value)} lang="ja" /></label>
          <label>So sánh: mẫu gần nghĩa<input value={cmpOther} onChange={(e) => setCmpOther(e.target.value)} lang="ja" /></label>
          <label>So sánh: mô tả đúng<input value={cmpCorrect} onChange={(e) => setCmpCorrect(e.target.value)} /></label>
          <label className="span2">So sánh: các mô tả sai (mỗi dòng một mô tả)<textarea rows={3} value={cmpWrongs} onChange={(e) => setCmpWrongs(e.target.value)} /></label>
          <label className="span2">Các mẫu dễ nhầm (mỗi dòng một mẫu)<textarea rows={2} value={similar} onChange={(e) => setSimilar(e.target.value)} lang="ja" /></label>
        </div>
      </details>
      {error && <p role="alert" className="error">{error}</p>}
      <div className="row">
        <button className="primary" onClick={save}>Lưu</button>
        <button onClick={onCancel}>Hủy</button>
      </div>
      <h3>Lịch sử</h3>
      {history.length === 0 ? (
        <p className="empty">Chưa có lượt làm bài nào.</p>
      ) : (
        <ul className="plain small">
          {history.slice(0, 10).map((h) => (
            <li key={h.id}>
              {new Date(h.at).toLocaleString('vi-VN')} — {h.correct ? '✓ Đúng' : '✗ Sai'} ({QUESTION_TYPE_LABEL[h.type]})
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
