import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  // Relative paths, so the built site works in any folder, including GitHub Pages.
  base: './',
  plugins: [react()],
  build: { chunkSizeWarningLimit: 1400 },
});
