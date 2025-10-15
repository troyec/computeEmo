import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: true,
    proxy: {
      // 代理情感分析API
      '/api/emotion': {
        target: 'http://192.168.233.59:996',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/emotion/, '/predict'),
      },
      // 代理灵犀平台API
      '/api/lingxi': {
        target: 'http://za-aigc-platform.test.za.biz',
        changeOrigin: true,
        rewrite: (path) =>
          path.replace(
            /^\/api\/lingxi/,
            '/v2/bots/b2024031517087101/s2025101410525533/execute'
          ),
      },
      // 代理灵犀平台API
      '/api/cuishou': {
        target: 'http://za-aigc-platform.test.za.biz',
        changeOrigin: true,
        rewrite: (path) =>
          path.replace(
            /^\/api\/cuishou/,
            '/v2/bots/b2024031517087101/s2025101417219009/execute'
          ),
      },
    },
  },
});
