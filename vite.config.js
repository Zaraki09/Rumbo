import { cpSync, existsSync, mkdirSync, readdirSync } from "node:fs";
import { basename, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

const root = fileURLToPath(new URL(".", import.meta.url));
const htmlPages = readdirSync(root).filter((file) => file.endsWith(".html"));
const legacyScripts = ["src/legacy/script.js", "src/legacy/destination.js", "src/legacy/favorites.js", "src/legacy/navigation.js"];

const copyLegacyRuntimeFiles = {
  name: "copy-legacy-runtime-files",
  apply: "build",
  closeBundle() {
    const output = resolve(root, "dist");
    mkdirSync(resolve(output, "src/legacy"), { recursive: true });
    for (const file of legacyScripts) {
      const source = resolve(root, file);
      if (existsSync(source)) cpSync(source, resolve(output, file));
    }
    const assets = resolve(root, "assets");
    if (existsSync(assets)) cpSync(assets, resolve(output, "assets"), { recursive: true });
  },
};

export default defineConfig({
  root,
  base: "./",
  publicDir: false,
  plugins: [copyLegacyRuntimeFiles],
  build: {
    outDir: "dist",
    rollupOptions: {
      input: Object.fromEntries(
        htmlPages.map((file) => [basename(file, ".html"), resolve(root, file)]),
      ),
    },
  },
});

