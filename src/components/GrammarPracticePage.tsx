import { useEffect, useState } from 'react';
import type { AppApi } from '../useAppData';
import type { Session } from '../types';
import { fetchAiStatus } from '../ai/client';
import { GrammarPractice } from './GrammarPractice';

interface Props {
  api: AppApi;
  onStart: (s: Session) => void;
  onResume: (id: string) => void;
  /** Chuyển sang tab Ngữ pháp để sửa hoặc tạo lại nội dung bằng AI. */
  onManage: (ids: string[], ai: boolean) => void;
}

/** Tab luyện tập ngữ pháp (tách khỏi tab quản lý mẫu). */
export function GrammarPracticePage({ api, onStart, onResume, onManage }: Props) {
  const [aiReady, setAiReady] = useState(false);

  useEffect(() => {
    let alive = true;
    void fetchAiStatus().then((s) => alive && setAiReady(!!s?.configured));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <GrammarPractice
      view={api.grammar}
      aiReady={aiReady}
      fixBusy={false}
      onFix={(ids) => onManage(ids, true)}
      onStart={onStart}
      onResume={onResume}
      onAbandon={(s) => void api.saveSession({ ...s, status: 'abandoned', updatedAt: new Date().toISOString() })}
      onEdit={(id) => onManage([id], false)}
    />
  );
}
