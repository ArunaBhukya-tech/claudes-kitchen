import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    // Calls to /api/* from the website go to the local payment server
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
});
