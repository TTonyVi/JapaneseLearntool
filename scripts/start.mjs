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

async function alive(url = URL) {
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(1500) });
    return r.ok;
  } catch {
    return false;
  }
}

if (hidden) {
  const apiUp = await alive('http://127.0.0.1:8787/api/status');
  const webUp = await alive(URL);
  // Đã chạy đủ thì chỉ mở trình duyệt; thiếu thành phần nào thì chỉ khởi động lại thành phần đó.
  if (!apiUp || !webUp) {
    const log = openSync(join(root, '.app.log'), 'a');
    const jobs = [];
    if (!apiUp) jobs.push([join('scripts', 'run-api.mjs')]);
    if (!webUp) jobs.push([join('node_modules', 'vite', 'bin', 'vite.js'), '--port', '5173', '--strictPort']);
    // Chạy node trực tiếp (không qua npm.cmd/cmd.exe) để không có cửa sổ console nào xuất hiện.
    for (const args of jobs) {
      spawn(process.execPath, args, { cwd: root, detached: true, windowsHide: true, stdio: ['ignore', log, log] }).unref();
    }
    for (let i = 0; i < 60; i++) {
      if ((await alive(URL)) && (await alive('http://127.0.0.1:8787/api/status'))) break;
      await new Promise((r) => setTimeout(r, 500));
    }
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
