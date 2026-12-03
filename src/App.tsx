import { useEffect, useRef, useState, type ReactNode } from 'react';
import { planSeedImport } from './lib/n2Import';
import { isDue } from './lib/srs';
import { useNow } from './useNow';
import { useAppData } from './useAppData';
import { Dashboard } from './components/Dashboard';
import { WordsPage } from './components/WordsPage';
import { GrammarPage } from './components/GrammarPage';
import { GrammarPracticePage } from './components/GrammarPracticePage';
import { QuizSetup, type QuizSource } from './components/QuizSetup';
import { QuizRunner } from './components/QuizRunner';
import { QuizResult } from './components/QuizResult';
import { BackupPage } from './components/BackupPage';
import { isGrammarType, type Session } from './types';

type Tab = 'dashboard' | 'words' | 'grammar' | 'gpractice' | 'quiz' | 'backup';
const TABS: { id: Tab; label: string }[] = [
  { id: 'dashboard', label: 'Tổng quan' },
  { id: 'words', label: 'Từ vựng' },
  { id: 'grammar', label: 'Ngữ pháp' },
  { id: 'gpractice', label: 'Luyện tập ngữ pháp' },
  { id: 'quiz', label: 'Luyện tập từ vựng' },
  { id: 'backup', label: 'Sao lưu' },
];

const isGrammarSession = (s: Session) => s.questions.some((q) => isGrammarType(q.type));

export default function App() {
  const api = useAppData();
  const now = useNow();
  const dueCount: Partial<Record<Tab, number>> = {
    quiz: api.data.words.filter((w) => isDue(w.srs, now)).length,
    gpractice: api.grammar.words.filter((w) => isDue(w.srs, now)).length,
  };
  const [tab, setTab] = useState<Tab>('dashboard');
  const [activeId, setActiveId] = useState<string | null>(null);
  const [preset, setPreset] = useState<QuizSource | undefined>();
  const [editId, setEditId] = useState<string | null>(null);
  const [grammarJump, setGrammarJump] = useState<{ ids: string[]; ai: boolean; n: number } | null>(null);

  // Mẫu thuộc bộ N2 đã nạp từ phiên bản cũ: tự bổ sung bài và ví dụ minh họa (giữ nguyên nội dung người dùng).
  const backfilled = useRef(false);
  const { ready, grammar: grammarView, upsertWords } = api;
  useEffect(() => {
    if (!ready || backfilled.current) return;
    if (!grammarView.words.some((w) => w.kind === 'grammar')) return;
    backfilled.current = true;
    void import('./data/n2Grammar').then(({ N2_GRAMMAR }) => {
      const { tagged } = planSeedImport(N2_GRAMMAR, grammarView.words);
      if (tagged.length > 0) void upsertWords(tagged);
    });
  }, [ready, grammarView.words, upsertWords]);

  const session = api.rawData.sessions.find((s) => s.id === activeId);
  const grammarSession = session && isGrammarSession(session) ? session : undefined;
  const vocabSession = session && !isGrammarSession(session) ? session : undefined;

  const startSession = (s: Session) => {
    void api.saveSession(s);
    setActiveId(s.id);
    setTab(isGrammarSession(s) ? 'gpractice' : 'quiz');
  };

  /** Màn làm bài / kết quả dùng chung cho từ vựng và ngữ pháp. */
  const runnerFor = (s: Session): ReactNode =>
    s.status === 'finished' ? (
      <QuizResult session={s} onRetry={startSession} onClose={() => setActiveId(null)} />
    ) : (
      <QuizRunner api={api} session={s} onExit={() => setActiveId(null)} />
    );

  const quiz: ReactNode =
    vocabSession && vocabSession.status !== 'abandoned' ? (
      runnerFor(vocabSession)
    ) : (
      <QuizSetup
        key={preset ?? 'default'}
        api={api}
        preset={preset}
        onStart={startSession}
        onResume={setActiveId}
        onEditWord={(id) => {
          setEditId(id);
          setTab('words');
        }}
      />
    );

  const grammar: ReactNode =
    grammarSession && grammarSession.status !== 'abandoned' ? (
      runnerFor(grammarSession)
    ) : (
      <GrammarPracticePage
        api={api}
        onStart={startSession}
        onResume={setActiveId}
        onManage={(ids, ai) => {
          setGrammarJump({ ids, ai, n: (grammarJump?.n ?? 0) + 1 });
          setTab('grammar');
        }}
      />
    );

  return (
    <div className="app">
      <header>
        <h1>Ôn JLPT N2</h1>
        <nav aria-label="Điều hướng chính">
          {TABS.map((t) => (
            <button key={t.id} className={tab === t.id ? 'tab active' : 'tab'} aria-current={tab === t.id} onClick={() => setTab(t.id)}>
              {t.label}
              {(dueCount[t.id] ?? 0) > 0 && <span className="due-badge" title="Số mục đến hạn ôn">{dueCount[t.id]}</span>}
            </button>
          ))}
        </nav>
      </header>
      <main>
        {api.error && (
          <div role="alert" className="error banner">
            {api.error} <button onClick={api.clearError}>Đóng</button>
          </div>
        )}
        {api.migration && (
          <div role="status" className="notice banner">
            Đã chuyển lịch ôn của {api.migration.count} mục sang thuật toán FSRS. Dữ liệu cũ đã được sao lưu tự động trong trình duyệt.{' '}
            <button
              onClick={() => {
                const url = URL.createObjectURL(new Blob([api.migration!.backupJson], { type: 'application/json' }));
                const link = document.createElement('a');
                link.href = url;
                link.download = 'sao-luu-truoc-khi-chuyen-FSRS.json';
                link.click();
                URL.revokeObjectURL(url);
              }}
            >
              Tải bản sao lưu
            </button>{' '}
            <button onClick={api.dismissMigration}>Đóng</button>
          </div>
        )}
        {api.restored > 0 && (
          <div role="status" className="notice banner">
            ✅ Đã tự động khôi phục {api.restored} mục từ bản sao lưu trước đó (IndexedDB bị trống, có thể do xóa dữ liệu trình duyệt).{' '}
            <button onClick={api.dismissRestored}>Đóng</button>
          </div>
        )}
        {!api.ready ? (
          <p className="muted">Đang tải dữ liệu…</p>
        ) : (
          <>
            {tab === 'dashboard' && (
              <Dashboard
                api={api}
                onQuiz={(p) => {
                  setActiveId(null);
                  setPreset(p);
                  setTab('quiz');
                }}
              />
            )}
            {tab === 'words' && <WordsPage key={editId ?? 'none'} api={api} initialEditId={editId} />}
            {tab === 'grammar' && (
              <GrammarPage
                key={grammarJump?.n ?? 0}
                api={api}
                initialEditId={grammarJump && !grammarJump.ai ? grammarJump.ids[0] : null}
                autoFixIds={grammarJump?.ai ? grammarJump.ids : []}
              />
            )}
            {tab === 'gpractice' && grammar}
            {tab === 'quiz' && quiz}
            {tab === 'backup' && <BackupPage api={api} />}
          </>
        )}
      </main>
    </div>
  );
}
