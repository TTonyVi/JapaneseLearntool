// Khởi động cả máy chủ API (AI) và giao diện, rồi mở trình duyệt.
//  - Mặc định: chạy trong cửa sổ này, đóng cửa sổ để dừng.
//  - --hidden: chạy ngầm, không có cửa sổ terminal; dừng bằng Dung-ung-dung.bat.
import { spawn, exec } from 'node:child_process';
import { openSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const URL = 'http://localhost:5173/';
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
const hidden = process.argv.includes('--hidden');
const root = join(dirname(fileURLToPath(import.meta.url)), '..');

/** Mở trình duyệt mặc định; trả về sau khi lệnh mở đã được hệ điều hành nhận. */
const openBrowser = () =>
  new Promise((resolve) => {
    const cmd = process.platform === 'win32' ? `start "" ${URL}` : `xdg-open ${URL}`;
    exec(cmd, { windowsHide: true }, () => resolve());
    setTimeout(resolve, 3000);
  });

async function alive() {
  try {
    const r = await fetch(URL, { signal: AbortSignal.timeout(1500) });
    return r.ok;
  } catch {
    return false;
  }
}

if (hidden) {
  // Đã chạy ngầm từ trước thì chỉ mở trình duyệt.
  if (await alive()) {
    await openBrowser();
    process.exit(0);
  }
  const log = openSync(join(root, '.app.log'), 'a');
  // Chạy node trực tiếp (không qua npm.cmd/cmd.exe) để không có cửa sổ console nào xuất hiện.
  const jobs = [
    ['--env-file-if-exists=.env', 'server/index.mjs'],
    [join('node_modules', 'vite', 'bin', 'vite.js'), '--port', '5173', '--strictPort'],
  ];
  for (const args of jobs) {
    const child = spawn(process.execPath, args, {
      cwd: root,
      detached: true,
      windowsHide: true,
      stdio: ['ignore', log, log],
    });
    child.unref();
  }
  for (let i = 0; i < 60; i++) {
    if (await alive()) break;
    await new Promise((r) => setTimeout(r, 500));
  }
  await openBrowser();
  process.exit(0);
}

const children = [];

function run(name, args) {
  const child = spawn(npm, args, { stdio: 'inherit', shell: true });
  child.on('exit', (code) => {
    console.log(`\n[${name}] đã dừng (mã ${code}).`);
    stopAll();
  });
  children.push(child);
}

function stopAll() {
  for (const c of children) {
    if (!c.killed && c.pid) {
      if (process.platform === 'win32') exec(`taskkill /pid ${c.pid} /T /F`);
      else c.kill();
    }
  }
  setTimeout(() => process.exit(0), 500);
}

process.on('SIGINT', stopAll);
process.on('SIGTERM', stopAll);

console.log('Đang khởi động ứng dụng... (đóng cửa sổ này để dừng)\n');
run('api', ['run', 'api']);
run('web', ['run', 'dev', '--', '--port', '5173', '--strictPort']);

setTimeout(() => {
  openBrowser();
  console.log(`\nĐã mở ${URL}`);
}, 3000);
