import { dayKey } from './srs';

export interface DayGroup<T> {
  /** YYYY-MM-DD theo giờ địa phương. */
  day: string;
  label: string;
  items: T[];
}

function labelFor(day: string, now: Date): string {
  const [y, m, d] = day.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  const diff = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() - date.getTime()) / 86_400_000);
  const text = date.toLocaleDateString('vi-VN', { weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric' });
  if (diff === 0) return `Hôm nay · ${text}`;
  if (diff === 1) return `Hôm qua · ${text}`;
  return text;
}

/** Nhóm theo ngày thêm (createdAt), ngày mới nhất trước; trong ngày giữ thứ tự mới nhất trước. */
export function groupByDay<T extends { createdAt: string }>(items: T[], now: Date = new Date()): DayGroup<T>[] {
  const groups = new Map<string, T[]>();
  for (const it of [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt))) {
    const key = dayKey(new Date(it.createdAt));
    const list = groups.get(key);
    if (list) list.push(it);
    else groups.set(key, [it]);
  }
  return [...groups.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([day, list]) => ({ day, label: labelFor(day, now), items: list }));
}
