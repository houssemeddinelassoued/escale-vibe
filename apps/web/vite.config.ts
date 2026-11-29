import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// /api/* est relayé vers l'API Node (ESCALE_API, par défaut http://localhost:4310).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: process.env.ESCALE_API ?? 'http://localhost:4310',
        rewrite: (p) => p.replace(/^\/api/, ''),
      },
    },
  },
});
