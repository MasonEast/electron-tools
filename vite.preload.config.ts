import { defineConfig } from 'vite';
import path from 'path';

// https://vitejs.dev/config
export default defineConfig({
  build: {
    lib: {
      entry: path.resolve(__dirname, 'src/preload/preload.ts'),
      formats: ['cjs'],
      fileName: () => '[name].js',
    },
    outDir: '.vite/build/preload',
    emptyOutDir: true,
    rollupOptions: {
      external: ['electron'],
    },
  },
});

