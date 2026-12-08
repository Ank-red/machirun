import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  COPYLEFT_NOTICE,
  DRIVER_RELEASES_URL,
  DRIVER_REPO_URL,
  DRIVER_SITE_URL,
  LICENSE_ID,
  escapeHtmlAttr,
  patchMapHtml,
  resolveSafeTrailingSlashRedirect,
} from "../src/core/portalUtils";

const REPO_ROOT = resolve(import.meta.dir, "..");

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

describe("resolveSafeTrailingSlashRedirect", () => {
  it("安全な末尾スラッシュなしパスへスラッシュを補完する", () => {
    expect(resolveSafeTrailingSlashRedirect("/download")).toBe("/download/");
    expect(resolveSafeTrailingSlashRedirect("/city-map")).toBe("/city-map/");
    expect(resolveSafeTrailingSlashRedirect("/map")).toBe("/map/");
    expect(resolveSafeTrailingSlashRedirect("/download?tab=guide")).toBe(
      "/download/?tab=guide",
    );
  });

  it("リダイレクト不要なパス（ルート・末尾スラッシュ済み・ファイル拡張子付き）は null を返す", () => {
    expect(resolveSafeTrailingSlashRedirect(undefined)).toBeNull();
    expect(resolveSafeTrailingSlashRedirect("")).toBeNull();
    expect(resolveSafeTrailingSlashRedirect("/")).toBeNull();
    expect(resolveSafeTrailingSlashRedirect("/download/")).toBeNull();
    expect(resolveSafeTrailingSlashRedirect("/assets/app.js")).toBeNull();
    expect(resolveSafeTrailingSlashRedirect("/map/index.html")).toBeNull();
  });

  it("プロトコル相対 URL や外部 URL などの Open Redirect 入力を拒否する", () => {
    expect(resolveSafeTrailingSlashRedirect("//download")).toBeNull();
    expect(resolveSafeTrailingSlashRedirect("///download")).toBeNull();
    expect(
      resolveSafeTrailingSlashRedirect("//evil.example/download"),
    ).toBeNull();
    expect(
      resolveSafeTrailingSlashRedirect("https://evil.example/download"),
    ).toBeNull();
    expect(resolveSafeTrailingSlashRedirect("/download//nested")).toBeNull();
  });

  it("パストラバーサル・制御文字・バックスラッシュ・フラグメントを拒否する", () => {
    expect(resolveSafeTrailingSlashRedirect("/../download")).toBeNull();
    expect(resolveSafeTrailingSlashRedirect("/download/..")).toBeNull();
    expect(resolveSafeTrailingSlashRedirect("/%2e%2e/download")).toBeNull();
    expect(resolveSafeTrailingSlashRedirect("/download\\evil")).toBeNull();
    expect(
      resolveSafeTrailingSlashRedirect("/download\r\nLocation: https://evil"),
    ).toBeNull();
    expect(
      resolveSafeTrailingSlashRedirect("/download?tab=guide\nX-Test: 1"),
    ).toBeNull();
    expect(resolveSafeTrailingSlashRedirect("/download\u0000")).toBeNull();
    expect(resolveSafeTrailingSlashRedirect("/download#hash")).toBeNull();
  });
});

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

describe("patchMapHtml", () => {
  it("フルスクリーン CSS・戻りリンク・viewport 修正を注入し、二重適用でも重複しない", () => {
    const sample = `<!doctype html>
<html lang="en">
<head>
<meta name="viewport" content="initial-scale=1,user-scalable=no,maximum-scale=1,width=device-width">
<title></title>
</head>
<body><div id="map"></div></body>
</html>`;

    const once = patchMapHtml(sample);
    expect(once).toContain('id="machirun-portal-back"');
    expect(once).toContain('href="/"');
    expect(once).toContain("window.self===window.top");
    expect(once).not.toContain("user-scalable=no");
    expect(once).not.toContain("maximum-scale=1");

    const twice = patchMapHtml(once);
    expect(twice).toBe(once);
  });
});

describe("ポータル定数", () => {
  it("Machirun Driver 公式サイトおよびライセンス定数が正しく定義されている", () => {
    expect(DRIVER_SITE_URL).toBe("https://ank-red.github.io/machirun-driver/");
    expect(DRIVER_REPO_URL).toBe("https://github.com/Ank-red/machirun-driver");
    expect(DRIVER_RELEASES_URL).toBe(
      "https://github.com/Ank-red/machirun-driver/releases",
    );
    expect(LICENSE_ID).toBe("GPL-3.0-only");
    expect(COPYLEFT_NOTICE).toBe("Copyleft 🄯 ANKRED All Rights Reversed.");
  });
});

describe("セキュリティ設定・インフラ設定", () => {
  it("public/_headers が全パスおよび /map/* の厳格な CSP を定義している", () => {
    const headersText = readFileSync(
      resolve(REPO_ROOT, "public/_headers"),
      "utf-8",
    );
    const globalBlock = extractHeadersBlock(headersText, "/*");
    const mapBlock = extractHeadersBlock(headersText, "/map/*");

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

    expect(mapBlock).toContain("Content-Security-Policy:");
    expect(mapBlock).toContain("connect-src 'self'");
    expect(mapBlock).toContain(
      "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
    );
    expect(mapBlock).toContain("object-src 'none'");
    expect(mapBlock).not.toContain("allorigins");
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

  it("すべての MPA index.html でズーム阻害の viewport 属性が存在しない", () => {
    const htmlFiles = [
      "src/pages/index.html",
      "src/pages/city-map/index.html",
      "src/pages/download/index.html",
    ];
    for (const relPath of htmlFiles) {
      const content = readFileSync(resolve(REPO_ROOT, relPath), "utf-8");
      expect(content).not.toContain("user-scalable=no");
      expect(content).not.toContain("maximum-scale=1");
    }
  });
});
