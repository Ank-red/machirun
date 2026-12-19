/** ポータル定数・セキュリティヘッダ・転送設定・HTML エスケープの単体テスト */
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
} from "../src/core/portalMeta.ts";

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

describe("ポータル定数", () => {
  it("Machirun Driver 公式サイトおよびライセンス定数が正しく定義されている", () => {
    expect(DRIVER_SITE_URL).toBe("https://machirun-driver.ank.red/");
    expect(DRIVER_REPO_URL).toBe("https://github.com/Ank-red/machirun-driver");
    expect(DRIVER_RELEASES_URL).toBe(
      "https://github.com/Ank-red/machirun-driver/releases",
    );
    expect(LICENSE_ID).toBe("GPL-3.0-only");
    expect(COPYLEFT_NOTICE).toBe("Copyleft 🄯 ANKRED All Rights Reversed.");
  });
});

describe("セキュリティ設定・インフラ設定", () => {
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
