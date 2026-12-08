import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve, sep } from "node:path";
import { createAppDefines, extractAppMeta } from "@ankred/toolkit-dev/vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig, type Plugin } from "vite";
import packageJson from "./package.json" with { type: "json" };
import {
  escapeHtmlAttr,
  patchMapHtml,
  resolveSafeTrailingSlashRedirect,
} from "./src/core/portalUtils.ts";

export default defineConfig(() => {
  const appMeta: Record<string, string> = {
    ...extractAppMeta(packageJson),
  };

  return {
    root: resolve(import.meta.dirname, "src/pages"),
    publicDir: resolve(import.meta.dirname, "public"),
    define: createAppDefines({
      packageJson,
      cwd: import.meta.dirname,
      includeChangelog: false,
      includeReadme: true,
    }),
    plugins: [
      machirunMapPlugin(),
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
          passenger: resolve(import.meta.dirname, "src/pages/index.html"),
          cityMap: resolve(
            import.meta.dirname,
            "src/pages/city-map/index.html",
          ),
          download: resolve(
            import.meta.dirname,
            "src/pages/download/index.html",
          ),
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
 * 解決後のパスが基準ディレクトリ配下に収まっているか検証する。
 */
function isInsideDirectory(baseDir: string, targetPath: string): boolean {
  const normalizedBase = baseDir.endsWith(sep) ? baseDir : `${baseDir}${sep}`;
  return targetPath.startsWith(normalizedBase);
}

/**
 * `public/map/index.html` にフルスクリーン表示用 CSS と単独アクセス時の戻り導線を自動注入するプラグイン
 * （元の GIS ファイルを一切書き換えずに dev / build 両方で適用する）
 */
function machirunMapPlugin(): Plugin {
  const pagesRoot = resolve(import.meta.dirname, "src/pages");
  const publicRoot = resolve(import.meta.dirname, "public");

  return {
    name: "machirun-map-fullscreen",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const rawUrl = req.url ?? "";
        const [pathname] = rawUrl.split("?");

        // 末尾スラッシュなしの場合、安全なパスかつ index.html が実在するときのみリダイレクト
        const safeRedirect = resolveSafeTrailingSlashRedirect(rawUrl);
        if (safeRedirect) {
          const [redirectPath = ""] = safeRedirect.split("?");
          const rel = redirectPath.slice(1, -1);
          const pageHtml = resolve(pagesRoot, rel, "index.html");
          const publicHtml = resolve(publicRoot, rel, "index.html");

          const hasPage =
            isInsideDirectory(pagesRoot, pageHtml) && existsSync(pageHtml);
          const hasPublic =
            isInsideDirectory(publicRoot, publicHtml) && existsSync(publicHtml);

          if (hasPage || hasPublic) {
            res.statusCode = 302;
            res.setHeader("Location", safeRedirect);
            res.end();
            return;
          }
        }

        // /map/ のフルスクリーン CSS および直接アクセス時戻り導線の注入
        if (pathname === "/map/" || pathname === "/map/index.html") {
          const mapHtmlPath = resolve(publicRoot, "map/index.html");
          if (existsSync(mapHtmlPath)) {
            const html = patchMapHtml(readFileSync(mapHtmlPath, "utf-8"));
            res.setHeader("Content-Type", "text/html; charset=utf-8");
            res.end(html);
            return;
          }
        }

        next();
      });
    },
    closeBundle() {
      const distMapHtml = resolve(import.meta.dirname, "dist/map/index.html");
      if (existsSync(distMapHtml)) {
        const html = readFileSync(distMapHtml, "utf-8");
        writeFileSync(distMapHtml, patchMapHtml(html), "utf-8");
      }
    },
  };
}
