import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { defineConfig } from 'vite';
import svgr from 'vite-plugin-svgr';
import reactIconsSubset from './vite-plugin-react-icons-subset.mjs';

export default defineConfig({
  plugins: [reactIconsSubset(), react(), svgr()],
  server: {
    port: 3000,
    open: true
  },
  build: {
    outDir: 'build',
    chunkSizeWarningLimit: 1500,
    reportCompressedSize: false,
    rollupOptions: {
      output: {
        // Deduping vfs_fonts left pdfmake, its 1.2 MB embedded font blob and
        // pdfBaseConfiguration as one shared group, which Rollup emitted as a
        // single 2.4 MB chunk. Keep the font DATA separate from the pdfmake
        // CODE so neither trips chunkSizeWarningLimit.
        manualChunks(id) {
          if (id.includes('vfs_fonts')) return 'vfs-fonts';
          if (id.includes('/node_modules/pdfmake/')) return 'pdfmake';
          return undefined;
        }
      }
    }
  },
  resolve: {
    alias: {
      '@images': resolve('./src/images'),
      '@accounting': resolve('./src/accounting'),
      '@assetManagement': resolve('./src/assetManagement'),
      '@purchaseInventory': resolve('./src/purchaseInventory'),
      '@requisition': resolve('./src/requisition'),
      '@reconciliation': resolve('./src/reconciliation'),
      '@revenue': resolve('./src/revenue'),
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

