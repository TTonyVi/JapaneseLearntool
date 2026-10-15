// Khởi động cả máy chủ API (AI) và giao diện, rồi mở trình duyệt. Đóng cửa sổ này để dừng tất cả.
import { spawn } from 'node:child_process';
import { exec } from 'node:child_process';

const URL = 'http://localhost:5173/';
const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm';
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
  const open = process.platform === 'win32' ? `start "" ${URL}` : `xdg-open ${URL}`;
  exec(open);
  console.log(`\nĐã mở ${URL}`);
}, 3000);
