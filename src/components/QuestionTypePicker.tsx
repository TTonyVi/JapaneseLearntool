import { QUESTION_TYPE_LABEL, type QuestionType } from '../types';

interface Props<T extends QuestionType> {
  all: T[];
  selected: ReadonlySet<T>;
  onChange: (next: Set<T>) => void;
}

/** Chọn các loại câu hỏi đưa vào bài (luôn giữ ít nhất một loại). */
export function QuestionTypePicker<T extends QuestionType>({ all, selected, onChange }: Props<T>) {
  const toggle = (t: T, on: boolean) => {
    const next = new Set(selected);
    if (on) next.add(t);
    else if (next.size > 1) next.delete(t);
    onChange(next);
  };
  return (
    <fieldset className="type-picker">
      <legend>Loại câu hỏi ({selected.size}/{all.length})</legend>
      <div className="row">
        {all.map((t) => (
          <label key={t} className="inline">
            <input type="checkbox" checked={selected.has(t)} onChange={(e) => toggle(t, e.target.checked)} />{' '}
            {QUESTION_TYPE_LABEL[t].replace('Ngữ pháp: ', '')}
          </label>
        ))}
        {selected.size < all.length && <button onClick={() => onChange(new Set(all))}>Chọn đủ {all.length} loại</button>}
      </div>
    </fieldset>
  );
}
