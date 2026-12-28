/** Vite ビルド設定およびアプリメタ・README 注入・ダウンロード静的 HTML 生成・BeerCSS フォント最適化プラグイン構成 */
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import {
  appHtmlPlaceholdersPlugin,
  createAppDefines,
  extractAppMeta,
  readmeAssetsPlugin,
} from "@ankred/toolkit-dev/vite";
import { beerCssFontSanitizerPlugin } from "@ankred/toolkit-ui/vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";
import type { Plugin } from "vite";
import packageJson from "./package.json" with { type: "json" };
import {
  applyDownloadMetaToHtml,
  MACHIRUN_PORTAL_APPS,
  PORTAL_ORIGIN,
} from "./src/core/portalMeta.ts";

export default defineConfig(() => {
  const appMeta = extractAppMeta(packageJson);
  const outDir = resolve(import.meta.dirname, "dist");

  return {
    root: import.meta.dirname,
    css: {
      transformer: "lightningcss" as const,
    },
    publicDir: resolve(import.meta.dirname, "public"),
    define: createAppDefines({
      packageJson,
      cwd: import.meta.dirname,
      includeChangelog: false,
      includeReadme: true,
      rewriteReadmeRelativeLinks: true,
      readmeLinkBranch: "prime",
    }),
    plugins: [
      beerCssFontSanitizerPlugin(),
      readmeAssetsPlugin({ rootDir: import.meta.dirname }),
      appHtmlPlaceholdersPlugin({ meta: appMeta }),
      createDownloadEntriesPlugin(outDir, appMeta),
      svelte(),
    ],
    build: {
      outDir,
      emptyOutDir: true,
      rollupOptions: {
        input: {
          portal: resolve(import.meta.dirname, "index.html"),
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

/**
 * ビルド完了後に `dist/download/<app>/index.html` の静的エントリ HTML（アプリ別 title /
 * description / OGP）を生成する。
 */
function createDownloadEntriesPlugin(
  outDir: string,
  appMeta: { APP_HOMEPAGE: string; APP_TITLE: string },
): Plugin {
  return {
    name: "machirun-download-static-entries",
    apply: "build",
    closeBundle() {
      const indexPath = resolve(outDir, "index.html");
      const baseHtml = readFileSync(indexPath, "utf-8");
      const origin = (appMeta.APP_HOMEPAGE || PORTAL_ORIGIN).replace(
        /\/+$/,
        "",
      );
      const siteName = appMeta.APP_TITLE || "Machirun";

      for (const app of MACHIRUN_PORTAL_APPS) {
        const targetPath = resolve(outDir, "download", app.id, "index.html");
        mkdirSync(dirname(targetPath), { recursive: true });
        writeFileSync(
          targetPath,
          applyDownloadMetaToHtml(baseHtml, app, { origin, siteName }),
          "utf-8",
        );
      }
    },
  };
}
