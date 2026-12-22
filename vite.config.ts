/** Vite ビルド設定およびアプリメタ・README 注入・BeerCSS フォント最適化プラグイン構成 */
import { resolve } from "node:path";
import { createAppDefines, extractAppMeta } from "@ankred/toolkit-dev/vite";
import { svelte } from "@sveltejs/vite-plugin-svelte";
import { defineConfig } from "vite";
import type { Plugin } from "vite";
import packageJson from "./package.json" with { type: "json" };
import {
  patchReadmeDefines,
  readmeAssetsPlugin,
} from "./scripts/viteReadmeAssets.ts";
import { escapeHtmlAttr } from "./src/core/portalMeta.ts";

/** BeerCSS の配布 CSS（minified / 非 minified）を示すモジュールパス判定パターン */
const BEER_CSS_MODULE_PATTERN =
  /node_modules\/beercss\/dist\/cdn\/beer(?:\.min)?\.css$/;

/** CSS 内の @font-face ブロック全体（ネストなし）に一致するパターン */
const FONT_FACE_BLOCK_PATTERN = /@font-face\s*\{([^}]*)\}/gi;

/** 本サイトで未使用の Material Symbols バリアント font-family 判定パターン */
const UNUSED_BEER_ICON_FONT_PATTERN =
  /font-family\s*:\s*["']?Material Symbols (?:Rounded|Sharp|Subset)["']?\s*(?:;|\s*$)/i;

/** BeerCSS の @font-face src から外部 CDN（cdn.jsdelivr.net）フォールバック候補を除去するパターン */
const BEER_CDN_FALLBACK_PATTERN =
  /,\s*url\(\s*['"]?https:\/\/cdn\.jsdelivr\.net\/npm\/beercss@[^)"']*['"]?\s*\)(?:\s*format\([^)]+\))?/gi;

/**
 * BeerCSS CSS から未使用アイコンフォント定義と外部 CDN フォールバック URL を除去する。
 *
 * CSP（`font-src 'self' data:`）でブロックされる `cdn.jsdelivr.net` 参照をバージョン非依存で取り除き、
 * サイト内で利用する `Material Symbols Outlined` のローカル `.woff2` 参照のみを維持する。
 *
 * @param css BeerCSS の CSS ソース文字列
 * @returns 不要な `@font-face` と外部 CDN フォールバックを除去した CSS 文字列
 */
export function sanitizeBeerCssFonts(css: string): string {
  return css.replace(FONT_FACE_BLOCK_PATTERN, (block, body: string) => {
    if (UNUSED_BEER_ICON_FONT_PATTERN.test(body)) {
      return "";
    }
    return block.replace(BEER_CDN_FALLBACK_PATTERN, "");
  });
}

export default defineConfig(() => {
  const appMeta: Record<string, string> = {
    ...extractAppMeta(packageJson),
  };

  return {
    root: import.meta.dirname,
    publicDir: resolve(import.meta.dirname, "public"),
    define: patchReadmeDefines(
      createAppDefines({
        packageJson,
        cwd: import.meta.dirname,
        includeChangelog: false,
        includeReadme: true,
      }),
      appMeta.APP_REPOSITORY_URL ?? "",
    ),
    plugins: [
      createBeerCssFontSanitizerPlugin(),
      readmeAssetsPlugin(import.meta.dirname),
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

/**
 * Vite のモジュール ID が BeerCSS の配布 CSS かどうかを判定する。
 *
 * @param id Vite モジュール ID（OS 区切り文字差異とクエリ文字列を正規化して判定）
 * @returns BeerCSS の配布 CSS の場合は true
 */
function isBeerCssModule(id: string): boolean {
  const pathOnly = id.split("?", 1)[0] ?? "";
  return BEER_CSS_MODULE_PATTERN.test(pathOnly.replaceAll("\\", "/"));
}

/**
 * BeerCSS の CSS 読み込み前に外部 CDN フォールバックと未使用フォントを除去する Vite プラグインを生成する。
 *
 * @returns `enforce: "pre"` の Vite プラグイン
 */
function createBeerCssFontSanitizerPlugin(): Plugin {
  return {
    name: "strip-beercss-cdn-and-unused-fonts",
    enforce: "pre",
    transform(code: string, id: string) {
      if (!isBeerCssModule(id)) {
        return null;
      }
      const transformed = sanitizeBeerCssFonts(code);
      if (transformed === code) {
        return null;
      }
      return { code: transformed, map: null };
    },
  };
}
