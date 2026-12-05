import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Where the Express + MongoDB server runs in development.
const API_TARGET = process.env.API_PROXY_TARGET || 'http://localhost:5000';

export default defineConfig({
  plugins: [react()],
  // Hash-router builds use a relative base so they work from any folder.
  base: process.env.VITE_HASH_ROUTER === 'true' || process.env.VITE_MEMORY_ROUTER === 'true' ? './' : '/',
  server: {
    port: 5173,
    // Forward /api/... to the server, so the front end and API share one address.
    proxy: { '/api': API_TARGET },
  },
  preview: {
    proxy: { '/api': API_TARGET },
  },
});
