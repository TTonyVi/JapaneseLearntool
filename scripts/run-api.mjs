// Chạy máy chủ API cục bộ và tự khởi động lại nếu nó bị dừng đột ngột (dùng khi chạy ngầm).
import { spawn } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const MAX_FAST_RESTARTS = 10;
let fastRestarts = 0;

function start() {
  const startedAt = Date.now();
  const child = spawn(process.execPath, ['--env-file-if-exists=.env', 'server/index.mjs'], { cwd: root, stdio: 'inherit', windowsHide: true });
  child.on('exit', (code, signal) => {
    console.error(`[api] đã dừng (mã ${code}, tín hiệu ${signal}) lúc ${new Date().toLocaleString('vi-VN')}.`);
    // Chạy ổn định hơn 1 phút thì coi như lỗi lẻ; dừng liên tục thì thôi để tránh vòng lặp vô hạn.
    fastRestarts = Date.now() - startedAt > 60_000 ? 0 : fastRestarts + 1;
    if (fastRestarts > MAX_FAST_RESTARTS) {
      console.error('[api] dừng liên tục, không khởi động lại nữa. Xem lỗi phía trên.');
      process.exit(1);
    }
    console.error('[api] đang khởi động lại...');
    setTimeout(start, 1500);
  });
}

start();
