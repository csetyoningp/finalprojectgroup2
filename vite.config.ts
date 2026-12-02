import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

const isSingleFile = process.env.SINGLEFILE === '1';

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    ...(isSingleFile ? [viteSingleFile()] : []),
  ],
  build: isSingleFile
    ? {
        outDir: 'streamlit_dist',
        assetsInlineLimit: 100000000,
        cssCodeSplit: false,
      }
    : {
        outDir: 'dist',
        rollupOptions: {
          output: {
            manualChunks: {
              cytoscape: ['cytoscape'],
              recharts: ['recharts'],
              icons: ['lucide-react'],
            },
          },
        },
      },
  test: {
    environment: 'node',
    globals: true,
  },
});
