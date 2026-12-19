/** Vite ビルド設定およびアプリメタ・README 注入プラグイン構成 */
import { resolve } from "node:path";
import { createAppDefines, extractAppMeta } from "@ankred/toolkit-dev/vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";
import packageJson from "./package.json" with { type: "json" };
import { escapeHtmlAttr } from "./src/core/portalMeta.ts";

export default defineConfig(() => {
  const appMeta: Record<string, string> = {
    ...extractAppMeta(packageJson),
  };

  return {
    root: import.meta.dirname,
    publicDir: resolve(import.meta.dirname, "public"),
    define: createAppDefines({
      packageJson,
      cwd: import.meta.dirname,
      includeChangelog: false,
      includeReadme: true,
    }),
    plugins: [
      {
        name: "html-transform",
        transformIndexHtml: {
          order: "pre",
          handler: (html: string): string =>
            html.replace(/\{([A-Z0-9_]+)\}/g, (match, key: string) =>
              Object.hasOwn(appMeta, key)
                ? escapeHtmlAttr(appMeta[key] ?? "")
                : match,
            ),
        },
      },
      svelte(),
    ],
    build: {
      outDir: resolve(import.meta.dirname, "dist"),
      emptyOutDir: true,
      rollupOptions: {
        input: {
          passenger: resolve(import.meta.dirname, "index.html"),
        },
        output: {
          entryFileNames: "assets/[name].[hash].js",
          chunkFileNames: "assets/[name].[hash].js",
          assetFileNames: "assets/[name].[hash].[ext]",
        },
      },
    },
  };
});
