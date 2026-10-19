import type { AppData, Word } from '../types';
import type { Repo } from './idb';
import { migrateLeitnerSrs } from '../lib/fsrs';
import { exportBackup } from '../lib/backup';

export interface MigrationResult {
  words: Word[];
  /** Số từ được chuyển; 0 nghĩa là không có gì thay đổi. */
  count: number;
  /** Bản sao lưu JSON của dữ liệu TRƯỚC khi chuyển (chỉ có khi count > 0). */
  backupJson?: string;
}

/**
 * Chuyển lịch Leitner cũ sang FSRS. Thứ tự an toàn: sao lưu nguyên dữ liệu cũ vào IndexedDB trước,
 * rồi mới ghi các từ đã chuyển. Chỉ thêm trạng thái FSRS ước lượng; không xóa nội dung, tiến độ hay lịch sử.
 * Chạy lại nhiều lần không đổi gì (từ đã có thẻ FSRS được bỏ qua).
 */
export async function migrateToFsrs(repo: Repo, loaded: AppData): Promise<MigrationResult> {
  const words = loaded.words.map((w) => ({ ...w, srs: migrateLeitnerSrs(w.srs) }));
  const changed = words.filter((w, i) => w.srs !== loaded.words[i].srs);
  if (changed.length === 0) return { words: loaded.words, count: 0 };
  const backupJson = JSON.stringify(exportBackup(loaded), null, 2);
  await repo.saveBackup('Trước khi chuyển lịch ôn sang FSRS', backupJson);
  await repo.putWords(changed);
  return { words, count: changed.length, backupJson };
}
