import { fileURLToPath } from "node:url";
import vue from "@vitejs/plugin-vue";
import ts from "typescript";
import { defineConfig } from "vite";

export default defineConfig({
  root: fileURLToPath(new URL(".", import.meta.url)),
  plugins: [vue({ script: { fs: ts.sys } })],
  server: {
    fs: { allow: [fileURLToPath(new URL("..", import.meta.url))] },
  },
});
