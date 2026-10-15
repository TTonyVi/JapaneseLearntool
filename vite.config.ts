import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Giao diện gọi máy chủ API cục bộ (npm run api); khóa Gemini chỉ nằm ở máy chủ.
  server: { proxy: { '/api': 'http://127.0.0.1:8787' } },
});
