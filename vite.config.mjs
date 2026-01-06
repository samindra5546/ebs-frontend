import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { defineConfig } from 'vite';
import svgr from 'vite-plugin-svgr';

export default defineConfig({
  plugins: [react(), svgr()],
  server: {
    port: 3000,
    open: true,
    watch: {
      ignored: ['**/font-awesome/**']
    }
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
  },
  preview: {
    port: 3100
  }
});

