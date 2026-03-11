import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    host: true, // Listen on all addresses
    port: 5173,
    strictPort: true, // Throw error if port is taken
    open: true // Open browser automatically
  },
  build: {
    outDir: "dist",
    sourcemap: true
  }
});
