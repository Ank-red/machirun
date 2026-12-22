/** ポータル定数・公開境界・セキュリティヘッダ・転送設定・HTML エスケープの単体テスト */
import { describe, expect, it } from "bun:test";
import { readdirSync, readFileSync } from "node:fs";
import { extname, resolve } from "node:path";
import {
  COPYLEFT_NOTICE,
  DRIVER_RELEASES_URL,
  DRIVER_REPO_URL,
  DRIVER_SITE_URL,
  EXPLORER_REPO_URL,
  EXPLORER_SITE_URL,
  LICENSE_ID,
  MACHIRUN_PORTAL_APPS,
  NAVIGATOR_DOWNLOAD_URL,
  NAVIGATOR_REPO_URL,
  NAVIGATOR_WEB_URL,
  escapeHtmlAttr,
} from "../src/core/portalMeta.ts";
import {
  patchReadmeDefines,
  rewriteReadmeHtmlLinks,
} from "../scripts/viteReadmeAssets.ts";
import { sanitizeBeerCssFonts } from "../vite.config.ts";

const REPO_ROOT = resolve(import.meta.dir, "..");
const TEXT_EXTENSIONS = new Set([
  ".ts",
  ".svelte",
  ".css",
  ".html",
  ".md",
  ".txt",
  ".json",
  ".svg",
]);
const EXCLUDED_NAME_PATTERN = new RegExp(
  Buffer.from("YmVsdWdh", "base64").toString("utf-8"),
  "i",
);

/** `_headers` ファイルから指定パスのブロック本文を抽出する */
function extractHeadersBlock(content: string, routePrefix: string): string {
  const lines = content.split(/\r?\n/);
  const startIndex = lines.findIndex((line) => line.trim() === routePrefix);
  if (startIndex === -1) {
    return "";
  }
  const collected: string[] = [];
  for (let i = startIndex + 1; i < lines.length; i += 1) {
    const line = lines[i] ?? "";
    if (line.trim() !== "" && !line.startsWith(" ") && !line.startsWith("\t")) {
      break;
    }
    collected.push(line);
  }
  return collected.join("\n");
}

/** 指定ディレクトリ配下の検証対象テキストファイルを再帰的に収集する */
function collectTextFiles(dirPath: string): string[] {
  const files: string[] = [];
  for (const entry of readdirSync(dirPath, { withFileTypes: true })) {
    const fullPath = resolve(dirPath, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectTextFiles(fullPath));
      continue;
    }
    if (
      TEXT_EXTENSIONS.has(extname(entry.name)) ||
      entry.name === "_headers" ||
      entry.name === "_redirects"
    ) {
      files.push(fullPath);
    }
  }
  return files;
}

/** URL 文字列が完全修飾 HTTPS であることを検証する */
function expectHttpsUrl(url: string): void {
  expect(url.startsWith("https://")).toBe(true);
  expect(new URL(url).protocol).toBe("https:");
}

describe("escapeHtmlAttr", () => {
  it("HTML 属性やテキストの危険な文字をすべてエスケープする", () => {
    expect(escapeHtmlAttr(`<script>"&'</script>`)).toBe(
      "&lt;script&gt;&quot;&amp;&#39;&lt;/script&gt;",
    );
  });

  it("通常の日本語タイトルや URL は破壊しない", () => {
    expect(escapeHtmlAttr("Machirun 町林市ポータル")).toBe(
      "Machirun 町林市ポータル",
    );
    expect(escapeHtmlAttr("https://machirun.ank.red")).toBe(
      "https://machirun.ank.red",
    );
  });
});

describe("ポータル定数と公開アプリラインナップ", () => {
  it("各公開アプリの公式 URL およびライセンス定数が正しく定義されている", () => {
    expect(NAVIGATOR_WEB_URL).toBe("https://machirun-navigator.ank.red/");
    expect(NAVIGATOR_DOWNLOAD_URL).toBe(
      "https://machirun-navigator.ank.red/download/",
    );
    expect(NAVIGATOR_REPO_URL).toBe(
      "https://github.com/Ank-red/machirun-navigator",
    );
    expect(DRIVER_SITE_URL).toBe("https://machirun-driver.ank.red/");
    expect(DRIVER_REPO_URL).toBe("https://github.com/Ank-red/machirun-driver");
    expect(DRIVER_RELEASES_URL).toBe(
      "https://github.com/Ank-red/machirun-driver/releases",
    );
    expect(EXPLORER_SITE_URL).toBe("https://machirun-explorer.ank.red/");
    expect(EXPLORER_REPO_URL).toBe(
      "https://github.com/Ank-red/machirun-explorer",
    );
    expect(LICENSE_ID).toBe("GPL-3.0-only");
    expect(COPYLEFT_NOTICE).toBe("Copyleft 🄯 ANKRED All Rights Reversed.");
  });

  it("MACHIRUN_PORTAL_APPS が 3 アプリの必須項目を正しい順序と HTTPS URL で保持する", () => {
    expect(MACHIRUN_PORTAL_APPS.map((app) => app.id)).toEqual([
      "navigator",
      "driver",
      "explorer",
    ]);

    for (const app of MACHIRUN_PORTAL_APPS) {
      expect(app.name.length).toBeGreaterThan(0);
      expect(app.icon.length).toBeGreaterThan(0);
      expect(app.badge.length).toBeGreaterThan(0);
      expect(app.description.length).toBeGreaterThan(0);
      expect(app.primaryLink.label.length).toBeGreaterThan(0);
      expect(app.primaryLink.icon.length).toBeGreaterThan(0);
      expect(app.secondaryLink.label.length).toBeGreaterThan(0);
      expect(app.secondaryLink.icon.length).toBeGreaterThan(0);
      expectHttpsUrl(app.siteUrl);
      expectHttpsUrl(app.repoUrl);
      expectHttpsUrl(app.primaryLink.href);
      expectHttpsUrl(app.secondaryLink.href);
    }

    const [navigator, driver, explorer] = MACHIRUN_PORTAL_APPS;
    expect(navigator?.primaryLink.href).toBe(NAVIGATOR_WEB_URL);
    expect(navigator?.secondaryLink.href).toBe(NAVIGATOR_DOWNLOAD_URL);
    expect(driver?.primaryLink.href).toBe(DRIVER_SITE_URL);
    expect(driver?.secondaryLink.href).toBe(DRIVER_REPO_URL);
    expect(explorer?.primaryLink.href).toBe(EXPLORER_SITE_URL);
    expect(explorer?.secondaryLink.href).toBe(EXPLORER_REPO_URL);
  });

  it("すべての公開 URL 定数が HTTPS を使用する", () => {
    const urls = [
      NAVIGATOR_WEB_URL,
      NAVIGATOR_DOWNLOAD_URL,
      NAVIGATOR_REPO_URL,
      DRIVER_SITE_URL,
      DRIVER_REPO_URL,
      DRIVER_RELEASES_URL,
      EXPLORER_SITE_URL,
      EXPLORER_REPO_URL,
    ];
    for (const url of urls) {
      expectHttpsUrl(url);
    }
  });
});

describe("公開境界・セキュリティ設定・インフラ設定", () => {
  it("公開ソース・設定・ドキュメントに非公開プロジェクト名称が混入していない", () => {
    const targets = [
      resolve(REPO_ROOT, "index.html"),
      resolve(REPO_ROOT, "package.json"),
      resolve(REPO_ROOT, "README.md"),
      resolve(REPO_ROOT, "README/CODING_STANDARDS.md"),
      resolve(REPO_ROOT, "README/img/overview.svg"),
      ...collectTextFiles(resolve(REPO_ROOT, "scripts")),
      ...collectTextFiles(resolve(REPO_ROOT, "src")),
      ...collectTextFiles(resolve(REPO_ROOT, "public")),
    ];

    for (const filePath of targets) {
      const content = readFileSync(filePath, "utf-8");
      expect(EXCLUDED_NAME_PATTERN.test(content)).toBe(false);
    }
  });

  it("public/_headers が全パスへ厳格な CSP を定義している", () => {
    const headersText = readFileSync(
      resolve(REPO_ROOT, "public/_headers"),
      "utf-8",
    );
    const globalBlock = extractHeadersBlock(headersText, "/*");

    expect(globalBlock).toContain("X-Content-Type-Options: nosniff");
    expect(globalBlock).toContain(
      "Referrer-Policy: strict-origin-when-cross-origin",
    );
    expect(globalBlock).toContain("X-Frame-Options: SAMEORIGIN");
    expect(globalBlock).toContain(
      "Permissions-Policy: geolocation=(), microphone=(), camera=()",
    );
    expect(globalBlock).toContain("Content-Security-Policy:");
    expect(globalBlock).toContain("connect-src 'self'");
    expect(globalBlock).toContain("frame-ancestors 'self'");
    expect(globalBlock).toContain("object-src 'none'");
    expect(headersText).not.toContain("/map/*");
  });

  it("wrangler.toml が Pages 現行記法（pages_build_output_dir）を使用している", () => {
    const wranglerText = readFileSync(
      resolve(REPO_ROOT, "wrangler.toml"),
      "utf-8",
    );
    expect(wranglerText).toContain('pages_build_output_dir = "./dist"');
    expect(wranglerText).not.toContain("[site]");
    expect(wranglerText).not.toContain("bucket =");
  });

  it("public/_redirects が旧ページを Driver 公式サイトとトップへ恒久転送する", () => {
    const redirectsText = readFileSync(
      resolve(REPO_ROOT, "public/_redirects"),
      "utf-8",
    );
    expect(redirectsText).toContain(
      "/download https://machirun-driver.ank.red/ 301",
    );
    expect(redirectsText).toContain(
      "/download/* https://machirun-driver.ank.red/ 301",
    );
    expect(redirectsText).toContain("/city-map/* / 301");
    expect(redirectsText).toContain("/map/* / 301");
  });

  it("index.html でズーム阻害の viewport 属性が存在しない", () => {
    const content = readFileSync(resolve(REPO_ROOT, "index.html"), "utf-8");
    expect(content).not.toContain("user-scalable=no");
    expect(content).not.toContain("maximum-scale=1");
  });
});

describe("sanitizeBeerCssFonts", () => {
  it("バージョン番号や書式差異に依存せず外部 CDN 候補と未使用フォント定義を除去し Outlined を維持する", () => {
    const sampleCss = [
      `@font-face {`,
      `  font-family: "Material Symbols Outlined";`,
      `  font-style: normal;`,
      `  src: url(material-symbols-outlined.woff2) format("woff2"), url('https://cdn.jsdelivr.net/npm/beercss@5.9.9/dist/cdn/material-symbols-outlined.woff2') format('woff2');`,
      `}`,
      `@font-face{font-family:Material Symbols Rounded;src:url(material-symbols-rounded.woff2) format("woff2"),url(https://cdn.jsdelivr.net/npm/beercss@6.0.0/dist/cdn/material-symbols-rounded.woff2) format("woff2")}`,
      `@font-face{font-family:Material Symbols Sharp;src:url(material-symbols-sharp.woff2) format("woff2"),url(https://cdn.jsdelivr.net/npm/beercss@5.0.3/dist/cdn/material-symbols-sharp.woff2) format("woff2")}`,
      `@font-face{font-family:Material Symbols Subset;src:url(material-symbols-subset.woff2) format("woff2"),url(https://cdn.jsdelivr.net/npm/beercss@5.0.3/dist/cdn/material-symbols-subset.woff2) format("woff2")}`,
      `:root{--font-icon:"Material Symbols Outlined"}`,
    ].join("\n");

    const sanitized = sanitizeBeerCssFonts(sampleCss);
    expect(sanitized).not.toContain("cdn.jsdelivr.net");
    expect(sanitized).not.toContain("Material Symbols Rounded");
    expect(sanitized).not.toContain("Material Symbols Sharp");
    expect(sanitized).not.toContain("Material Symbols Subset");
    expect(sanitized).toContain('"Material Symbols Outlined"');
    expect(sanitized).toContain(
      'src: url(material-symbols-outlined.woff2) format("woff2");',
    );
    expect(sanitized).toContain(
      ':root{--font-icon:"Material Symbols Outlined"}',
    );
  });

  it("実際の BeerCSS 配布 CSS（minified / 非 minified）で CDN 参照を除去しつつ構文と Outlined を維持する", () => {
    for (const fileName of ["beer.min.css", "beer.css"]) {
      const css = readFileSync(
        resolve(REPO_ROOT, "node_modules/beercss/dist/cdn", fileName),
        "utf-8",
      );
      const sanitized = sanitizeBeerCssFonts(css);
      const openBraces = (sanitized.match(/\{/g) ?? []).length;
      const closeBraces = (sanitized.match(/\}/g) ?? []).length;

      expect(sanitized).not.toContain("cdn.jsdelivr.net");
      expect(sanitized).not.toContain("Material Symbols Rounded");
      expect(sanitized).not.toContain("Material Symbols Sharp");
      expect(sanitized).not.toContain("Material Symbols Subset");
      expect(sanitized).toContain("Material Symbols Outlined");
      expect(sanitized).toContain(
        'url(material-symbols-outlined.woff2) format("woff2")',
      );
      expect(sanitized).toContain(
        '--font-icon:"Material Symbols Outlined"'.replace(
          ":",
          fileName === "beer.css" ? ": " : ":",
        ),
      );
      expect(openBraces).toBe(closeBraces);
    }
  });
});

describe("viteReadmeAssets", () => {
  it("README 内の相対リンクを GitHub blob URL へ変換し外部リンク属性を補完する", () => {
    const html = [
      '<a href="./README/DEVELOPMENT.md">開発ガイド</a>',
      '<a href="./README/CODING_STANDARDS.md">規約</a>',
      '<a href="./README/CHANGELOG.md">更新履歴</a>',
      '<a href="./AGENTS.md">AGENTS</a>',
      '<a href="./LICENSE">LICENSE</a>',
      '<a href="https://machirun-navigator.ank.red/">Navigator</a>',
      '<a href="#apps">一覧</a>',
    ].join("\n");

    const rewritten = rewriteReadmeHtmlLinks(
      html,
      "git+https://github.com/Ank-red/machirun.git",
    );

    for (const relPath of [
      "README/DEVELOPMENT.md",
      "README/CODING_STANDARDS.md",
      "README/CHANGELOG.md",
      "AGENTS.md",
      "LICENSE",
    ]) {
      expect(rewritten).toContain(
        `href="https://github.com/Ank-red/machirun/blob/prime/${relPath}" target="_blank" rel="noopener noreferrer"`,
      );
    }
    expect(rewritten).toContain(
      '<a href="https://machirun-navigator.ank.red/">Navigator</a>',
    );
    expect(rewritten).toContain('<a href="#apps">一覧</a>');
  });

  it("patchReadmeDefines が __APP_README_HTML__ のみ書き換え他キーを保持する", () => {
    const patched = patchReadmeDefines(
      {
        __APP_TITLE__: JSON.stringify("Machirun"),
        __APP_README_HTML__: JSON.stringify('<p><a href="./LICENSE">L</a></p>'),
      },
      "https://github.com/Ank-red/machirun",
    );

    expect(patched.__APP_TITLE__).toBe(JSON.stringify("Machirun"));
    expect(JSON.parse(patched.__APP_README_HTML__ ?? '""')).toBe(
      '<p><a href="https://github.com/Ank-red/machirun/blob/prime/LICENSE" target="_blank" rel="noopener noreferrer">L</a></p>',
    );
  });
});
