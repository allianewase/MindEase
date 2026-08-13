import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // Mirrors the Vercel rewrite in vercel.json. The frontend uses relative
    // /api paths in both environments and never knows the API lives elsewhere,
    // so cookies and same-origin behaviour are identical in dev and prod.
    proxy: {
      '/api': {
        target: 'http://localhost:4100',
        changeOrigin: false,
      },
    },
  },
});
