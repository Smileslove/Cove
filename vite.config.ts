import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react(), tailwindcss()],
  base: './',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        newtab: path.resolve(__dirname, 'index.html'),
        popup: path.resolve(__dirname, 'popup.html'),
      },
      output: {
        manualChunks(id) {
          if (id.includes('@dnd-kit')) return 'dnd';
          if (id.includes('kubai-icons')) return 'kubai-icons';
          if (id.includes('lucide-react') || id.includes('simple-icons')) {
            return 'icons';
          }
          return undefined;
        },
      },
    },
  },
});
