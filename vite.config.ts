import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vite";
import ts from "typescript";

export default defineConfig({
  plugins: [vue({ script: { fs: ts.sys } })],
  build: {
    lib: {
      entry: "src/entry.ts",
      formats: ["es"],
      fileName: () => "index.js",
      cssFileName: "style",
    },
    rollupOptions: {
      external: /^(vue|iztro|lunar-lite)(\/|$)/,
      output: { assetFileNames: "[name][extname]" },
    },
  },
});
