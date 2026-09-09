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
    chunkSizeWarningLimit: 1500
  },
  resolve: {
    alias: {
      '@images': resolve('./src/images'),
      '@accounting': resolve('./src/accounting'),
      '@assetManagement': resolve('./src/assetManagement'),
      '@purchaseInventory': resolve('./src/purchaseInventory'),
      '@requisition': resolve('./src/requisition'),
      '@': resolve('./src')
    }
  },
  define: {
    'process.env': {}
  },
  preview: {
    port: 3100
  }
});

