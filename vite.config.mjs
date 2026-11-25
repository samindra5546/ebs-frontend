import react from '@vitejs/plugin-react';
import { resolve } from 'path';
import { defineConfig, loadEnv } from 'vite';
import svgr from 'vite-plugin-svgr';
import reactIconsSubset from './vite-plugin-react-icons-subset.mjs';

// Local dev: Auth's refresh cookie is SameSite=Strict, so Auth must share the
// page's site. DEV_AUTH_PROXY_TARGET (a gateway serving Auth under /auth) plus
// VITE_AUTH_ADMIN_BASE_URL=/auth proxies Auth through this server.
const buildAuthProxy = (target) =>
  target ? { '/auth/': { target, changeOrigin: true } } : undefined;

export default defineConfig(({ mode }) => ({
  plugins: [reactIconsSubset(), react(), svgr()],
  server: {
    port: 3000,
    open: true,
    proxy: buildAuthProxy(
      loadEnv(mode, process.cwd(), '').DEV_AUTH_PROXY_TARGET
    )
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
}));

