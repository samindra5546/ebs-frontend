import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { defineConfig } from 'vite';
import svgr from 'vite-plugin-svgr';

export default defineConfig({
  plugins: [react(), svgr()],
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
      '@images': resolve('./src/images'),
      $flight: resolve(__dirname, './src/flight'),
      $utilities: resolve(__dirname, './src/utilities'),
      $tour: resolve(__dirname, './src/tour'),
      '$tour-components': resolve(__dirname, './src/tour/components'),
      '$tour-hooks': resolve(__dirname, './src/tour/hooks'),
      '$tour-pages': resolve(__dirname, './src/tour/pages'),
      '$tour-api': resolve(__dirname, './src/tour/tour-api'),
      '$tour-utils': resolve(__dirname, './src/tour/tour-utils')
    }
  }
});
