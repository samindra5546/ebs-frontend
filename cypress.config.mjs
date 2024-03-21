import { defineConfig } from 'cypress';
import viteConfig from './vite.config.mjs';

export default defineConfig({
  scrollBehavior: false,
  e2e: {
    experimentalRunAllSpecs: true,
    viewportWidth: 1366,
    viewportHeight: 768
    // setupNodeEvents(on, config) {
    // }
  },
  component: {
    devServer: {
      framework: 'react',
      bundler: 'vite',
      viteConfig: viteConfig
    }
  },
  env: {
    BASE_URL: 'http://localhost:3000'
  }
});
