import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vite.dev/config/
export default defineConfig({
  // GitHub Pages 部署需要相对路径
  base: './',
  plugins: [react()],
  server: {
    host: '127.0.0.1',
    port: 7890,
    strictPort: false,
  },
  optimizeDeps: {
    exclude: ['onnxruntime-web'],
  },
  build: {
    target: 'esnext',
  },
});
