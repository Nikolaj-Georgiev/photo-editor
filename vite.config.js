import { defineConfig } from 'vite';

export default defineConfig({
  root: '.',
  base: '/',
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    minify: 'terser',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          filters: ['./src/js/filters/index.js'],
          adjustments: ['./src/js/adjustments/index.js'],
          tools: ['./src/js/tools/BrushTool.js', './src/js/tools/TextTool.js']
        }
      }
    }
  },
  server: {
    port: 3000,
    open: true
  },
  preview: {
    port: 4173
  }
});
