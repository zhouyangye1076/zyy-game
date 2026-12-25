import { defineConfig } from 'vite';

/**
 * Supports both local dev (`/`), arbitrary static subpath hosting (`./`),
 * and GitHub Pages automatic deployment (`/<repo-name>/` via `VITE_BASE_PATH`).
 */
export default defineConfig({
  base: process.env.VITE_BASE_PATH || './',
  build: {
    chunkSizeWarningLimit: 900,
  },
});
