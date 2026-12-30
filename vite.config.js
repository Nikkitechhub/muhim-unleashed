import { defineConfig } from "vite";

export default defineConfig({
  base: "./",

  server: {
    host: "0.0.0.0",
    port: 5173
  },

  build: {
    outDir: "dist",
    emptyOutDir: true,
    sourcemap: true,
    target: "es2022"
  },

  test: {
    environment: "node",
    include: ["tests/**/*.test.js"]
  }
});
