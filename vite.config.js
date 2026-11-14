import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Hash-router builds use a relative base so they work from any folder.
  base: process.env.VITE_HASH_ROUTER === 'true' || process.env.VITE_MEMORY_ROUTER === 'true' ? './' : '/',
  server: { port: 5173 },
});
