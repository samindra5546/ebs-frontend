import react from "@vitejs/plugin-react";
import { resolve } from "path";
import { defineConfig } from "vite";

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: true,
  },
  build: {
    outDir: "build",
    minify: true,
    chunkSizeWarningLimit: 2000,
  },
  resolve: {
    alias: {
      "@images": resolve("./src/images"),
    },
  },
});
