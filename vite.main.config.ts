import { defineConfig } from 'vite';
import path from 'path';

// https://vitejs.dev/config
export default defineConfig({
  build: {
    lib: {
      entry: path.resolve(__dirname, 'src/main/main.ts'),
      formats: ['cjs'],
      fileName: () => '[name].js',
    },
    outDir: '.vite/build/main',
    emptyOutDir: true,
    rollupOptions: {
      external: ['electron'],
    },
  },
});

