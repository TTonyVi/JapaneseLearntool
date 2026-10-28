import { useMemo, useState } from 'react';
import type { AppApi } from '../useAppData';
import type { JlptLevel, Sense, Word, WordStatus } from '../types';
import { classifyInput, createWord, matchesSearch, normalizeText, parseWordList } from '../lib/words';
import { wordStatus } from '../lib/srs';
import { createSampleWords } from '../lib/sampleWords';
import { formatKanjiLines, parseKanjiLines, splitLines } from '../lib/review';
import { AiPanel } from './AiPanel';
import { groupByDay } from '../lib/groupByDay';

export const STATUS_LABEL: Record<WordStatus, string> = {
  new: 'Mới',
  learning: 'Đang học',
  mastered: 'Đã thuộc',
  due: 'Đến hạn ôn',
};

const LEVELS: JlptLevel[] = ['unverified', 'N2', 'N3', 'N1', 'N4', 'N5'];

const fmtDate = (iso?: string) => (iso ? new Date(iso).toLocaleDateString('vi-VN') : '—');

export function WordsPage({ api, initialEditId }: { api: AppApi; initialEditId?: string | null }) {
  const { words, attempts } = api.data;
  const [input, setInput] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [existing, setExisting] = useState<Word[]>([]);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<WordStatus | 'all' | 'favorite'>('all');
  const [editingId, setEditingId] = useState<string | null>(initialEditId ?? null);
  const [drafts, setDrafts] = useState<Word[]>([]);
  const [regenerate, setRegenerate] = useState<Word[] | null>(null);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const dropDraft = (id: string) => setDrafts((ds) => ds.filter((d) => d.id !== id));
  const now = new Date();

  const add = () => {
    const items = parseWordList(input);
    if (items.length === 0) {
      setMessage('Bạn chưa nhập từ nào. Hãy nhập ít nhất một từ tiếng Nhật.');
      return;
    }
    const { fresh, duplicatesInInput, existing: dup } = classifyInput(items, words);
    if (fresh.length > 0) void api.upsertWords(fresh.map((t) => createWord(t)));
    const parts = [`Đã thêm ${fresh.length} từ mới.`];
    if (duplicatesInInput.length) parts.push(`Bỏ qua ${duplicatesInInput.length} từ lặp trong danh sách nhập.`);
    if (dup.length) parts.push(`${dup.length} từ đã có trong danh sách (không bị ghi đè).`);
    if (fresh.length) parts.push('Hãy bấm "Sửa" để bổ sung cách đọc, nghĩa, ví dụ để tạo đủ 6 loại câu hỏi.');
    setMessage(parts.join(' '));
    setExisting(dup.map((d) => d.word));
    setInput('');
  };

  const addSamples = () => {
    const samples = createSampleWords(new Set(words.map((w) => normalizeText(w.text))));
    if (samples.length === 0) {
      setMessage('Bộ từ mẫu đã có đầy đủ trong danh sách.');
      return;
    }
    void api.upsertWords(samples);
    setMessage(`Đã thêm ${samples.length} từ mẫu (demo, mức JLPT chưa xác minh).`);
  };

  const filtered = useMemo(
    () =>
      words
        .filter((w) => matchesSearch(w, query))
        .filter((w) => {
          if (statusFilter === 'all') return true;
          if (statusFilter === 'favorite') return w.favorite;
          return wordStatus(w.srs, now) === statusFilter;
        })
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [words, query, statusFilter],
  );

  const editing = drafts.find((d) => d.id === editingId) ?? words.find((w) => w.id === editingId);

  return (
    <div className="stack">
      <section className="card">
        <h2>Thêm từ vựng</h2>
        <p className="muted">Nhập một từ hoặc dán nhiều từ, mỗi từ một dòng (hoặc cách nhau bởi dấu phẩy, 、).</p>
        <textarea
          rows={4}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={'染みる\n見かける\n振り向く'}
          aria-label="Danh sách từ vựng"
        />
        <div className="row">
          <button className="primary" onClick={add}>Thêm từ</button>
          <button onClick={addSamples}>Thêm bộ từ mẫu (demo)</button>
        </div>
        {message && <p role="status" className="notice">{message}</p>}
        {existing.length > 0 && (
          <ul className="plain">
            {existing.map((w) => (
              <li key={w.id}>
                「{w.text}」 đã có.{' '}
                <button className="link" onClick={() => setEditingId(w.id)}>Mở mục này để cập nhật</button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <AiPanel
        words={words}
        drafts={drafts}
        regenerate={regenerate}
        onRegenerateDone={() => setRegenerate(null)}
        onDrafts={(ds) =>
          setDrafts((cur) => [...cur.filter((c) => !ds.some((d) => d.id === c.id)), ...ds])
        }
        onEditDraft={(d) => setEditingId(d.id)}
        onSaveDraft={(d) => {
          void api.upsertWords([d]);
          dropDraft(d.id);
        }}
        onSaveAll={(ds) => {
          void api.upsertWords(ds);
          setDrafts((cur) => cur.filter((c) => !ds.some((d) => d.id === c.id)));
        }}
        onDiscardDraft={dropDraft}
      />

      {editing && (
        <WordEditor
          key={editing.id}
          word={editing}
          words={words}
          history={attempts.filter((a) => a.wordId === editing.id).sort((a, b) => b.at.localeCompare(a.at))}
          onSave={(w) => {
            void api.upsertWords([w]);
            dropDraft(w.id);
            setEditingId(null);
          }}
          onCancel={() => setEditingId(null)}
        />
      )}

      <section className="card">
        <h2>Danh sách từ ({filtered.length}/{words.length})</h2>
        <div className="row">
          <input
            type="search"
            placeholder="Tìm theo từ, cách đọc, nghĩa…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Tìm kiếm"
          />
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)} aria-label="Lọc trạng thái">
            <option value="all">Tất cả</option>
            <option value="favorite">Yêu thích</option>
            {(Object.keys(STATUS_LABEL) as WordStatus[]).map((s) => (
              <option key={s} value={s}>{STATUS_LABEL[s]}</option>
            ))}
          </select>
        </div>
        {words.length > 0 && (
          <div className="row">
            <button onClick={() => setSelected(new Set(filtered.map((w) => w.id)))}>Chọn tất cả</button>
            <button onClick={() => setSelected(new Set())} disabled={selected.size === 0}>Bỏ chọn</button>
            <button
              disabled={selected.size === 0}
              onClick={() => setRegenerate(words.filter((w) => selected.has(w.id)))}
              title="Tạo lại nội dung các từ đã chọn bằng AI"
            >
              Tạo lại bằng AI cho {selected.size} từ đã chọn
            </button>
            <button onClick={() => setRegenerate(filtered)} title="Tạo lại nội dung tất cả các từ đang hiển thị bằng AI">
              Tạo lại tất cả ({filtered.length})
            </button>
          </div>
        )}
        {words.length === 0 && <p className="empty">Chưa có từ nào. Hãy thêm từ ở trên hoặc dùng bộ từ mẫu để thử.</p>}
        {words.length > 0 && filtered.length === 0 && <p className="empty">Không tìm thấy từ phù hợp.</p>}
        {groupByDay(filtered).map((group) => (
          <div key={group.day} className="day-group">
            <h3 className="day-head">
              {group.label} <span className="muted small">· {group.items.length} từ</span>
            </h3>
            <ul className="word-list">
          {group.items.map((w) => {
            const st = wordStatus(w.srs, now);
            return (
              <li key={w.id} className="word-row">
                <input
                  type="checkbox"
                  className="pick"
                  checked={selected.has(w.id)}
                  aria-label={`Chọn ${w.text}`}
                  onChange={(e) => {
                    const n = new Set(selected);
                    if (e.target.checked) n.add(w.id);
                    else n.delete(w.id);
                    setSelected(n);
                  }}
                />
                <button
                  className={`star ${w.favorite ? 'on' : ''}`}
                  aria-pressed={w.favorite}
                  aria-label={w.favorite ? 'Bỏ yêu thích' : 'Đánh dấu yêu thích'}
                  onClick={() => void api.upsertWords([{ ...w, favorite: !w.favorite }])}
                >
                  ★
                </button>
                <div className="word-main">
                  <span className="jp big">{w.text}</span>{' '}
                  <span className="jp muted">{w.reading}</span>
                  <div>
                    {w.meaning || <span className="muted">(chưa có nghĩa)</span>}
                    {w.senses && w.senses.length > 0 && <span className="badge"> +{w.senses.length} nghĩa</span>}
                  </div>
                  <div className="muted small">
                    Đúng {w.srs.correctCount} · Sai {w.srs.incorrectCount} · Ôn lần sau: {fmtDate(w.srs.nextReview)}
                  </div>
                </div>
                <span className={`badge ${st}`}>{STATUS_LABEL[st]}</span>
                <button onClick={() => setEditingId(w.id)}>Sửa</button>
                <button onClick={() => setRegenerate([w])} title="Tạo lại nội dung bằng AI (cần máy chủ API)">Tạo lại bằng AI</button>
                <button
                  className="danger"
                  onClick={() => {
                    if (window.confirm(`Xóa từ 「${w.text}」? Thao tác này không thể hoàn tác.`)) {
                      void api.removeWord(w.id);
                      if (editingId === w.id) setEditingId(null);
                    }
                  }}
                >
                  Xóa
                </button>
              </li>
            );
          })}
            </ul>
          </div>
        ))}
      </section>
    </div>
  );
}

function WordEditor(props: {
  word: Word;
  words: Word[];
  history: { id: string; at: string; correct: boolean; type: string }[];
  onSave: (w: Word) => void;
  onCancel: () => void;
}) {
  const { word } = props;
  const [text, setText] = useState(word.text);
  const [reading, setReading] = useState(word.reading);
  const [meaning, setMeaning] = useState(word.meaning);
  const [level, setLevel] = useState<JlptLevel>(word.level);
  const [kanji, setKanji] = useState(formatKanjiLines(word.kanji));
  const [exJa, setExJa] = useState(word.example.ja);
  const [exForm, setExForm] = useState(word.example.form ?? '');
  const [exVi, setExVi] = useState(word.example.vi);
  const [note, setNote] = useState(word.note);
  const [mD, setMD] = useState(word.meaningDistractors.join('\n'));
  const [rD, setRD] = useState(word.readingDistractors.join('\n'));
  const [fD, setFD] = useState(word.fillDistractors.join('\n'));
  const [wE, setWE] = useState(word.wrongExamples.join('\n'));
  const [syn, setSyn] = useState(word.synonym ?? '');
  const [synR, setSynR] = useState(word.synonymReading ?? '');
  const [synM, setSynM] = useState(word.synonymMeaning ?? '');
  const [synD, setSynD] = useState((word.synonymDistractors ?? []).join('\n'));
  const [senses, setSenses] = useState<Sense[]>(word.senses ?? []);
  const [error, setError] = useState<string | null>(null);

  const save = () => {
    const t = normalizeText(text);
    if (!t) return setError('Từ vựng không được để trống.');
    if (props.words.some((w) => w.id !== word.id && normalizeText(w.text) === t)) {
      return setError(`「${t}」 đã tồn tại trong danh sách. Hãy mở mục có sẵn để cập nhật.`);
    }
    const now = new Date().toISOString();
    props.onSave({
      ...word,
      text: t,
      reading: normalizeText(reading),
      meaning: meaning.trim(),
      level,
      kanji: parseKanjiLines(kanji),
      example: { ja: exJa.trim(), vi: exVi.trim(), form: exForm.trim() || undefined },
      note: note.trim(),
      meaningDistractors: splitLines(mD),
      readingDistractors: splitLines(rD),
      fillDistractors: splitLines(fD),
      wrongExamples: splitLines(wE),
      synonym: normalizeText(syn) || undefined,
      synonymReading: normalizeText(synR) || undefined,
      synonymMeaning: synM.trim() || undefined,
      synonymDistractors: splitLines(synD),
      senses: senses.length > 0 ? senses : undefined,
      updatedAt: now,
      contentUpdatedAt: now,
      source: word.source === 'ai' ? 'ai' : word.source ?? 'manual',
      generationStatus: 'manual',
    });
  };

  return (
    <section className="card" aria-label="Sửa từ vựng">
      <h2>Sửa: <span className="jp">{word.text}</span></h2>
      <div className="grid2">
        <label>Từ (kanji/hiragana)<input value={text} onChange={(e) => setText(e.target.value)} lang="ja" /></label>
        <label>Cách đọc (hiragana)<input value={reading} onChange={(e) => setReading(e.target.value)} lang="ja" /></label>
        <label className="span2">Nghĩa tiếng Việt<input value={meaning} onChange={(e) => setMeaning(e.target.value)} /></label>
        <label>
          Cấp độ JLPT
          <select value={level} onChange={(e) => setLevel(e.target.value as JlptLevel)}>
            {LEVELS.map((l) => <option key={l} value={l}>{l === 'unverified' ? 'Chưa xác minh' : l}</option>)}
          </select>
        </label>
        <label className="span2">
          Kanji / Hán Việt (mỗi dòng: <code>染=NHIỄM=nhuộm</code>, thêm <code>?</code> cuối dòng nếu chưa chắc)
          <textarea rows={2} value={kanji} onChange={(e) => setKanji(e.target.value)} />
        </label>
        <label className="span2">Câu ví dụ (tiếng Nhật)<input value={exJa} onChange={(e) => setExJa(e.target.value)} lang="ja" /></label>
        <label>Dạng từ trong câu (nếu đã chia, vd. 染みて)<input value={exForm} onChange={(e) => setExForm(e.target.value)} lang="ja" /></label>
        <label className="span2">Dịch câu ví dụ (tiếng Việt)<input value={exVi} onChange={(e) => setExVi(e.target.value)} /></label>
        <label className="span2">Từ đồng nghĩa (đáp án đúng của câu hỏi đồng nghĩa)<input value={syn} onChange={(e) => setSyn(e.target.value)} lang="ja" /></label>
        <label>Cách đọc từ đồng nghĩa<input value={synR} onChange={(e) => setSynR(e.target.value)} lang="ja" /></label>
        <label>Nghĩa từ đồng nghĩa<input value={synM} onChange={(e) => setSynM(e.target.value)} /></label>
        <label className="span2">Ghi chú sắc thái / cách dùng<textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} /></label>
      </div>
      <details>
        <summary>Đáp án nhiễu (tùy chọn, mỗi dòng một đáp án)</summary>
        <div className="grid2">
          <label>Nghĩa gây nhầm<textarea rows={3} value={mD} onChange={(e) => setMD(e.target.value)} /></label>
          <label>Cách đọc gây nhầm<textarea rows={3} value={rD} onChange={(e) => setRD(e.target.value)} lang="ja" /></label>
          <label>Từ gây nhầm khi điền chỗ trống<textarea rows={3} value={fD} onChange={(e) => setFD(e.target.value)} lang="ja" /></label>
          <label>Câu dùng sai / không tự nhiên<textarea rows={3} value={wE} onChange={(e) => setWE(e.target.value)} lang="ja" /></label>
          <label>Từ gây nhầm với từ đồng nghĩa<textarea rows={3} value={synD} onChange={(e) => setSynD(e.target.value)} lang="ja" /></label>
        </div>
      </details>
      {senses.length > 0 && (
        <details open>
          <summary>Các nghĩa khác ({senses.length}): mỗi lần tạo bài sẽ bốc ngẫu nhiên một nghĩa</summary>
          <ul className="plain">
            {senses.map((s, i) => (
              <li key={i} className="review-item">
                <div><strong>{s.meaning}</strong></div>
                <div className="jp">{s.example.ja}</div>
                <div className="muted small">{s.example.vi}</div>
                <button className="danger" onClick={() => setSenses(senses.filter((_, k) => k !== i))}>Xóa nghĩa này</button>
              </li>
            ))}
          </ul>
        </details>
      )}
      {error && <p role="alert" className="error">{error}</p>}
      <div className="row">
        <button className="primary" onClick={save}>Lưu</button>
        <button onClick={props.onCancel}>Hủy</button>
      </div>
      <h3>Lịch sử</h3>
      <p className="muted small">
        Đúng {word.srs.correctCount} · Sai {word.srs.incorrectCount} · Ôn gần nhất: {fmtDate(word.srs.lastReviewed)} · Ôn lần sau: {fmtDate(word.srs.nextReview)}
      </p>
      {props.history.length === 0 ? (
        <p className="empty">Chưa có lượt làm bài nào.</p>
      ) : (
        <ul className="plain small">
          {props.history.slice(0, 10).map((h) => (
            <li key={h.id}>
              {new Date(h.at).toLocaleString('vi-VN')} — {h.correct ? '✓ Đúng' : '✗ Sai'} ({h.type})
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
