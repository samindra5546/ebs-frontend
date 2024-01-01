import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { defineConfig } from 'vite';
import svgr from 'vite-plugin-svgr';
import cssInjectedByJsPlugin from 'vite-plugin-css-injected-by-js';

export default defineConfig({
  plugins: [react(), svgr(), cssInjectedByJsPlugin()],
  server: {
    port: 3000,
    open: true
  },
  build: {
    outDir: 'build',
    chunkSizeWarningLimit: 5000
  },
  resolve: {
    alias: {
      '@images': resolve('./src/images')
    }
  },
  define: {
    'process.env': {}
  }
});

