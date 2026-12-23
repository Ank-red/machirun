/** ポータル定数・DOM構造・CSP・ルーティング・releaseApi・buildSubApps・公開境界の単体テスト */
import { describe, expect, it } from "bun:test";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { extname, join, resolve } from "node:path";
import {
  assertSafeReleaseTag,
  hasInlineScript,
  validatePortalHtmlBundle,
  validateSubAppBundle,
} from "../scripts/buildSubApps.ts";
import {
  patchReadmeDefines,
  rewriteReadmeHtmlLinks,
} from "../scripts/viteReadmeAssets.ts";
import {
  COPYLEFT_NOTICE,
  LICENSE_ID,
  MACHIRUN_PORTAL_APPS,
  PORTAL_ORIGIN,
  applyDownloadMetaToHtml,
  escapeHtmlAttr,
  formatPageTitle,
  getPortalApp,
  isSafeHttpsUrl,
  resolveRouteFromPathname,
} from "../src/core/portalMeta.ts";
import {
  classifyInstallerPlatform,
  fetchAppReleases,
  formatFileSize,
  isSafeGitHubReleaseUrl,
  normalizeGithubReleases,
  parseReleaseNotes,
} from "../src/core/releaseApi.ts";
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

/** `Content-Security-Policy` ヘッダ行をディレクティブ名ごとのトークン配列へ分解する */
function parseCspDirectives(cspLine: string): Map<string, string[]> {
  const rawValue = cspLine.replace(/^\s*Content-Security-Policy:\s*/i, "");
  const directives = new Map<string, string[]>();
  for (const segment of rawValue.split(";")) {
    const trimmed = segment.trim();
    if (!trimmed) {
      continue;
    }
    const tokens = trimmed.split(/\s+/);
    const name = tokens[0]?.toLowerCase() ?? "";
    if (!name) {
      continue;
    }
    directives.set(name, tokens.slice(1));
  }
  return directives;
}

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

/** Svelte/HTML ソース内の見出しレベル出現順を抽出する（`<!-- ... -->` コメント除外） */
function extractHeadingLevels(source: string): number[] {
  const withoutComments = source.replace(/<!--[\s\S]*?-->/g, "");
  const matches = withoutComments.matchAll(/<h([1-6])\b/gi);
  return Array.from(matches, (m) => Number(m[1]));
}

describe("escapeHtmlAttr / isSafeHttpsUrl", () => {
  it("HTML 属性やテキストの危険な文字をすべてエスケープする", () => {
    expect(escapeHtmlAttr(`<script>"&'</script>`)).toBe(
      "&lt;script&gt;&quot;&amp;&#39;&lt;/script&gt;",
    );
  });

  it("HTTPS URL のみ安全と判定する", () => {
    expect(isSafeHttpsUrl("https://machirun.ank.red/")).toBe(true);
    expect(isSafeHttpsUrl("http://machirun.ank.red/")).toBe(false);
    expect(isSafeHttpsUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeHttpsUrl("not-a-url")).toBe(false);
  });
});

describe("ポータル定数・ルーティング・OGP 生成", () => {
  it("MACHIRUN_PORTAL_APPS が 3 アプリの必須項目・新ロゴ SVG・ブランド濃色を保持する", () => {
    expect(MACHIRUN_PORTAL_APPS.map((app) => app.id)).toEqual([
      "navigator",
      "driver",
      "explorer",
    ]);
    expect(LICENSE_ID).toBe("GPL-3.0-only");
    expect(COPYLEFT_NOTICE).toBe("Copyleft 🄯 ANKRED All Rights Reversed.");

    const navigator = getPortalApp("navigator");
    const driver = getPortalApp("driver");
    const explorer = getPortalApp("explorer");

    expect(navigator.icon).toBe("map");
    expect(navigator.wordmark.lightColor).toBe("#0078b2");
    expect(navigator.wordmark.darkColor).toBe("#85cff8");
    expect(driver.wordmark.lightColor).toBe("#40804b");
    expect(driver.wordmark.darkColor).toBe("#a2d6a8");
    expect(explorer.wordmark.lightColor).toBe("#80801f");
    expect(explorer.wordmark.darkColor).toBe("#d4d47a");

    for (const app of MACHIRUN_PORTAL_APPS) {
      expect(isSafeHttpsUrl(app.repoUrl)).toBe(true);
      expect(isSafeHttpsUrl(app.releasesUrl)).toBe(true);
      expect(app.downloadPath).toBe(`/download/${app.id}/`);
      const svgPath = resolve(
        REPO_ROOT,
        "public",
        `Machirun_${app.wordmark.fileStem}.svg`,
      );
      expect(existsSync(svgPath)).toBe(true);
    }
  });

  it("resolveRouteFromPathname が末尾スラッシュ有無と未知パスを正しく処理する", () => {
    expect(resolveRouteFromPathname("/")).toEqual({ kind: "portal" });
    expect(resolveRouteFromPathname("/download/driver")).toEqual({
      kind: "download",
      appId: "driver",
    });
    expect(resolveRouteFromPathname("/download/driver/")).toEqual({
      kind: "download",
      appId: "driver",
    });
    expect(resolveRouteFromPathname("/download/navigator")).toEqual({
      kind: "download",
      appId: "navigator",
    });
    expect(resolveRouteFromPathname("/download/explorer/")).toEqual({
      kind: "download",
      appId: "explorer",
    });
    expect(resolveRouteFromPathname("/download/unknown/")).toEqual({
      kind: "portal",
    });
  });

  it("applyDownloadMetaToHtml がアプリ別の title / description / OGP を置換する", () => {
    const baseHtml = [
      "<!doctype html>",
      '<html lang="ja"><head>',
      '<meta name="description" content="base" />',
      '<meta property="og:title" content="Machirun" />',
      `<meta property="og:url" content="${PORTAL_ORIGIN}/" />`,
      '<meta property="og:description" content="base" />',
      "<title>Machirun — 町林市総合ポータル</title>",
      "</head><body></body></html>",
    ].join("\n");

    const driver = getPortalApp("driver");
    const output = applyDownloadMetaToHtml(baseHtml, driver);

    expect(output).toContain(
      `<title>${formatPageTitle({ kind: "download", appId: "driver" })}</title>`,
    );
    expect(output).toContain(
      `<meta property="og:url" content="${PORTAL_ORIGIN}/download/driver/" />`,
    );
    expect(output).toContain(driver.download.summary);
  });
});

describe("セマンティック HTML・浅い DOM ネスト・見出し階層", () => {
  it("index.html に div#app ラッパーがなく viewport ズーム阻害も存在しない", () => {
    const html = readFileSync(resolve(REPO_ROOT, "index.html"), "utf-8");
    expect(html).not.toContain('id="app"');
    expect(html).not.toContain("user-scalable=no");
    expect(html).not.toContain("maximum-scale=1");
  });

  it("main.ts が document.body 直下へマウントしローカル標準フォントを読み込んでいる", () => {
    const mainTs = readFileSync(resolve(REPO_ROOT, "src/main.ts"), "utf-8");
    expect(mainTs).toContain("target: document.body");
    expect(mainTs).toContain('"@fontsource-variable/noto-sans-jp"');
    expect(mainTs).toContain('"@fontsource/monaspace-neon"');
  });

  it("app.css がローカル標準フォント・等幅字形・最スリムスクロールバーを定義している", () => {
    const appCss = readFileSync(resolve(REPO_ROOT, "src/app.css"), "utf-8");
    expect(appCss).toContain('"Noto Sans JP Variable"');
    expect(appCss).toContain("--font-mono:");
    expect(appCss).toContain('"Monaspace Neon"');
    expect(appCss).toContain('"calt" 1');
    expect(appCss).toContain('"tnum" 1');
    expect(appCss).toContain("scrollbar-width: thin");
    expect(appCss).toContain("::-webkit-scrollbar");
    expect(appCss).toContain("rgb(128 128 128 / 18%)");
    expect(appCss).toContain("rgb(128 128 128 / 52%)");
  });

  it("BarHeader.svelte に見出し要素を使わず a > strong を用いている", () => {
    const header = readFileSync(
      resolve(REPO_ROOT, "src/components/BarHeader.svelte"),
      "utf-8",
    );
    expect(extractHeadingLevels(header)).toEqual([]);
    expect(header).toContain("<strong");
  });

  it("Portal.svelte が旧バスロケ準備中セクションを撤去し h1→h2→h3 と浅い構造を維持している", () => {
    const portal = readFileSync(
      resolve(REPO_ROOT, "src/views/Portal.svelte"),
      "utf-8",
    );
    expect(portal).not.toContain("リアルタイム運行位置案内（準備中）");
    expect(extractHeadingLevels(portal)).toEqual([1, 2, 3]);
    expect(portal).toMatch(
      /<div class="grid">\s*\{#each MACHIRUN_PORTAL_APPS[\s\S]*?<article/,
    );
    expect((portal.match(/<div\b/g) ?? []).length).toBeLessThanOrEqual(2);
  });

  it("Download.svelte が {@html} を使用せず正しい見出し階層を持つ", () => {
    const download = readFileSync(
      resolve(REPO_ROOT, "src/views/Download.svelte"),
      "utf-8",
    );
    expect(download).not.toContain("{@html");
    const levels = extractHeadingLevels(download);
    expect(levels[0]).toBe(1);
    expect(levels).toContain(2);
    expect(levels).toContain(3);
    for (let i = 1; i < levels.length; i += 1) {
      const prev = levels[i - 1] ?? 1;
      const curr = levels[i] ?? 1;
      expect(curr - prev).toBeLessThanOrEqual(1);
    }
  });

  it("BrandWordmark.svelte が mask-image と BASE_URL を利用して描画している", () => {
    const wordmark = readFileSync(
      resolve(REPO_ROOT, "src/components/BrandWordmark.svelte"),
      "utf-8",
    );
    expect(wordmark).toContain("mask-image:");
    expect(wordmark).toContain("import.meta.env.BASE_URL");
    expect(wordmark).toContain("body.dark");
  });
});

describe("公開境界・セキュリティ設定・インフラ設定", () => {
  it("package.json が有効な SemVer かつ統合ビルド構成になっている", () => {
    const pkg = JSON.parse(
      readFileSync(resolve(REPO_ROOT, "package.json"), "utf-8"),
    ) as { version?: string; scripts?: { build?: string } };
    expect(pkg.version).toMatch(/^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/);
    expect(pkg.scripts?.build).toContain("scripts/buildSubApps.ts");
  });

  it("公開ソース・設定・ドキュメントに非公開プロジェクト名称が混入していない", () => {
    const targets = [
      resolve(REPO_ROOT, "index.html"),
      resolve(REPO_ROOT, "package.json"),
      resolve(REPO_ROOT, "README.md"),
      resolve(REPO_ROOT, "README/CODING_STANDARDS.md"),
      resolve(REPO_ROOT, "README/DEVELOPMENT.md"),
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

  it("public/_headers が単一統合の厳格な CSP を定義している", () => {
    const headersText = readFileSync(
      resolve(REPO_ROOT, "public/_headers"),
      "utf-8",
    );
    const globalBlock = extractHeadersBlock(headersText, "/*");
    const cspLine =
      globalBlock
        .split(/\r?\n/)
        .find((line) => line.trim().startsWith("Content-Security-Policy:")) ??
      "";
    const directives = parseCspDirectives(cspLine);

    expect(globalBlock).toContain("X-Content-Type-Options: nosniff");
    expect(globalBlock).toContain(
      "Referrer-Policy: strict-origin-when-cross-origin",
    );
    expect(globalBlock).toContain("X-Frame-Options: SAMEORIGIN");
    expect(globalBlock).toContain(
      "Permissions-Policy: geolocation=(), microphone=(), camera=()",
    );

    expect(directives.get("default-src")).toEqual(["'self'"]);
    expect(directives.get("script-src")).toEqual(["'self'"]);
    expect(directives.get("script-src")).not.toContain("'unsafe-inline'");
    expect(directives.get("script-src")).not.toContain("'unsafe-eval'");
    expect(directives.get("script-src")).not.toContain("*");
    expect(directives.get("style-src")).toEqual(["'self'", "'unsafe-inline'"]);
    expect(directives.get("img-src")).toEqual([
      "'self'",
      "data:",
      "blob:",
      "https://maps.machirun.ank.red",
    ]);
    expect(directives.get("font-src")).toEqual(["'self'", "data:"]);
    expect(directives.get("connect-src")).toEqual([
      "'self'",
      "https://api.github.com",
      "https://maps.machirun.ank.red",
    ]);
    expect(directives.get("worker-src")).toEqual(["'self'"]);
    expect(directives.get("manifest-src")).toEqual(["'self'"]);
    expect(directives.get("frame-ancestors")).toEqual(["'self'"]);
    expect(directives.get("base-uri")).toEqual(["'self'"]);
    expect(directives.get("object-src")).toEqual(["'none'"]);

    for (const [name, values] of directives) {
      expect(values.some((token) => token.includes("*"))).toBe(false);
      if (name !== "style-src") {
        expect(values).not.toContain("'unsafe-inline'");
      }
      expect(values).not.toContain("'unsafe-eval'");
    }
  });

  it("ソース index.html にインラインスクリプトが存在しない", () => {
    const html = readFileSync(resolve(REPO_ROOT, "index.html"), "utf-8");
    expect(hasInlineScript(html)).toBe(false);
  });

  it("public/_redirects が /navigator/* と /download/* の SPA フォールバックを定義している", () => {
    const redirectsText = readFileSync(
      resolve(REPO_ROOT, "public/_redirects"),
      "utf-8",
    );
    expect(redirectsText).toContain("/navigator/* /navigator/index.html 200");
    expect(redirectsText).toContain("/download/* /index.html 200");
  });

  it("wrangler.toml が Pages 現行記法（pages_build_output_dir）を使用している", () => {
    const wranglerText = readFileSync(
      resolve(REPO_ROOT, "wrangler.toml"),
      "utf-8",
    );
    expect(wranglerText).toContain('pages_build_output_dir = "./dist"');
    expect(wranglerText).not.toContain("[site]");
  });
});

describe("releaseApi", () => {
  it("インストーラのプラットフォーム種別とファイルサイズを正しく整形する", () => {
    expect(
      classifyInstallerPlatform("Machirun.Driver_2.0.1_x64-setup.exe"),
    ).toBe("windows");
    expect(
      classifyInstallerPlatform("machirun-driver_2.0.1_amd64.AppImage"),
    ).toBe("linux_appimage");
    expect(classifyInstallerPlatform("machirun-driver_2.0.1_amd64.deb")).toBe(
      "linux_deb",
    );
    expect(
      classifyInstallerPlatform("machirun-driver-2.0.1-1.x86_64.rpm"),
    ).toBe("linux_rpm");
    expect(classifyInstallerPlatform("source-archive.tar.gz")).toBe("other");
    expect(formatFileSize(0)).toBe("0 B");
    expect(formatFileSize(1536)).toBe("1.5 KB");
    expect(formatFileSize(5 * 1024 * 1024)).toBe("5.0 MB");
  });

  it("isSafeGitHubReleaseUrl が対象リポジトリの HTTPS URL のみ許可する", () => {
    expect(
      isSafeGitHubReleaseUrl(
        "https://github.com/Ank-red/machirun-driver/releases/tag/v2.0.1",
        "Ank-red/machirun-driver",
      ),
    ).toBe(true);
    expect(
      isSafeGitHubReleaseUrl(
        "https://github.com/Other/repo/releases/tag/v1.0.0",
        "Ank-red/machirun-driver",
      ),
    ).toBe(false);
    expect(
      isSafeGitHubReleaseUrl(
        "https://evil.example/file.exe",
        "Ank-red/machirun-driver",
      ),
    ).toBe(false);
  });

  it("normalizeGithubReleases がドラフト・署名・latest.json を除外し OS 順に並べる", () => {
    const releases = normalizeGithubReleases(
      [
        {
          id: 1,
          tag_name: "v9.9.9",
          draft: true,
          html_url:
            "https://github.com/Ank-red/machirun-driver/releases/tag/v9.9.9",
        },
        {
          id: 2,
          tag_name: "v2.0.1",
          name: "v2.0.1",
          prerelease: false,
          published_at: "2026-12-20T00:00:00Z",
          html_url:
            "https://github.com/Ank-red/machirun-driver/releases/tag/v2.0.1",
          body: "## 更新内容\n- **安定性**を改善しました (`v2.0.1`)\n- [詳細](https://example.com)",
          assets: [
            {
              name: "latest.json",
              browser_download_url:
                "https://github.com/Ank-red/machirun-driver/releases/download/v2.0.1/latest.json",
              size: 100,
            },
            {
              name: "Machirun.Driver_2.0.1_x64-setup.exe.sig",
              browser_download_url:
                "https://github.com/Ank-red/machirun-driver/releases/download/v2.0.1/Machirun.Driver_2.0.1_x64-setup.exe.sig",
              size: 64,
            },
            {
              name: "machirun-driver_2.0.1_amd64.deb",
              browser_download_url:
                "https://github.com/Ank-red/machirun-driver/releases/download/v2.0.1/machirun-driver_2.0.1_amd64.deb",
              size: 1000,
            },
            {
              name: "Machirun.Driver_2.0.1_x64-setup.exe",
              browser_download_url:
                "https://github.com/Ank-red/machirun-driver/releases/download/v2.0.1/Machirun.Driver_2.0.1_x64-setup.exe",
              size: 2000,
            },
            {
              name: "tampered.exe",
              browser_download_url: "https://evil.example/tampered.exe",
              size: 500,
            },
          ],
        },
      ],
      "Ank-red/machirun-driver",
    );

    expect(releases).toHaveLength(1);
    expect(releases[0]?.assets.map((a) => a.platform)).toEqual([
      "windows",
      "linux_deb",
    ]);
    expect(parseReleaseNotes("## 見出し\n- 項目\n本文")).toEqual([
      { kind: "heading", level: 2, text: "見出し" },
      { kind: "list", items: ["項目"] },
      { kind: "paragraph", text: "本文" },
    ]);
  });

  it("fetchAppReleases が正常系と 429 レート制限エラーを適切に処理する", async () => {
    const driver = getPortalApp("driver");
    const okResult = await fetchAppReleases(driver, {
      fetchImpl: (async () =>
        new Response(JSON.stringify([]), {
          status: 200,
        })) as unknown as typeof fetch,
    });
    expect(okResult).toEqual([]);

    await expect(
      fetchAppReleases(driver, {
        fetchImpl: (async () =>
          new Response("", { status: 429 })) as unknown as typeof fetch,
      }),
    ).rejects.toThrow("混み合っています");
  });
});

describe("buildSubApps 検証ヘルパー", () => {
  it("assertSafeReleaseTag が危険な参照名を拒否する", () => {
    expect(assertSafeReleaseTag("v1.0.2")).toBe("v1.0.2");
    expect(() => assertSafeReleaseTag("--upload-pack=sh")).toThrow();
    expect(() => assertSafeReleaseTag("v1..2")).toThrow();
    expect(() => assertSafeReleaseTag("v1.0.2; rm -rf /")).toThrow();
  });

  it("hasInlineScript がインライン実行スクリプトを正確に検出する", () => {
    expect(
      hasInlineScript(
        '<script type="module" src="/navigator/assets/a.js"></script>',
      ),
    ).toBe(false);
    expect(hasInlineScript("<script>window.evil=1;</script>")).toBe(true);
  });

  it("validateSubAppBundle が正常・local-map 混入・インライン script を正しく判定する", () => {
    const tempDir = mkdtempSync(join(tmpdir(), "machirun-subapp-test-"));
    try {
      writeFileSync(
        join(tempDir, "index.html"),
        '<script type="module" src="/navigator/assets/app.js"></script>',
      );
      writeFileSync(
        join(tempDir, "manifest.webmanifest"),
        JSON.stringify({ start_url: "/navigator/", scope: "/navigator/" }),
      );
      writeFileSync(join(tempDir, "sw.js"), "// sw");

      expect(validateSubAppBundle(tempDir).ok).toBe(true);

      mkdirSync(join(tempDir, "local-map"));
      expect(validateSubAppBundle(tempDir).ok).toBe(false);
      rmSync(join(tempDir, "local-map"), { recursive: true, force: true });

      writeFileSync(
        join(tempDir, "index.html"),
        '<script>alert(1)</script><script src="/navigator/assets/app.js"></script>',
      );
      expect(validateSubAppBundle(tempDir).ok).toBe(false);
    } finally {
      rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it("validatePortalHtmlBundle が dist/index.html と download/*/index.html のインライン script を検知する", () => {
    const tempDir = mkdtempSync(join(tmpdir(), "machirun-portal-html-test-"));
    try {
      mkdirSync(join(tempDir, "download", "driver"), { recursive: true });
      writeFileSync(
        join(tempDir, "index.html"),
        '<script type="module" src="/assets/portal.js"></script>',
      );
      writeFileSync(
        join(tempDir, "download", "driver", "index.html"),
        '<script type="module" src="/assets/portal.js"></script>',
      );
      expect(validatePortalHtmlBundle(tempDir).ok).toBe(true);

      writeFileSync(
        join(tempDir, "download", "driver", "index.html"),
        "<script>window.bad = true;</script>",
      );
      expect(validatePortalHtmlBundle(tempDir).ok).toBe(false);
    } finally {
      rmSync(tempDir, { recursive: true, force: true });
    }
  });

  it("ビルド済み dist/ の全 HTML にインライン script がなく local-map も混入していない", () => {
    const distDir = resolve(REPO_ROOT, "dist");
    if (!existsSync(distDir)) {
      return;
    }

    expect(validatePortalHtmlBundle(distDir).ok).toBe(true);
    for (const app of MACHIRUN_PORTAL_APPS) {
      const downloadHtmlPath = join(distDir, "download", app.id, "index.html");
      expect(existsSync(downloadHtmlPath)).toBe(true);
      expect(hasInlineScript(readFileSync(downloadHtmlPath, "utf-8"))).toBe(
        false,
      );
    }

    const navigatorDir = join(distDir, "navigator");
    expect(existsSync(join(navigatorDir, "local-map"))).toBe(false);
    expect(validateSubAppBundle(navigatorDir).ok).toBe(true);
  });
});

describe("sanitizeBeerCssFonts", () => {
  it("実際の BeerCSS 配布 CSS で CDN 参照を除去しつつ構文と Outlined を維持する", () => {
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
      expect(openBraces).toBe(closeBraces);
    }
  });
});

describe("viteReadmeAssets", () => {
  it("README 内の相対リンクを GitHub blob URL へ変換し外部リンク属性を補完する", () => {
    const html = [
      '<a href="./README/DEVELOPMENT.md">開発ガイド</a>',
      '<a href="./LICENSE">LICENSE</a>',
      '<a href="#apps">一覧</a>',
    ].join("\n");

    const rewritten = rewriteReadmeHtmlLinks(
      html,
      "git+https://github.com/Ank-red/machirun.git",
    );

    expect(rewritten).toContain(
      'href="https://github.com/Ank-red/machirun/blob/prime/README/DEVELOPMENT.md" target="_blank" rel="noopener noreferrer"',
    );
    expect(rewritten).toContain(
      'href="https://github.com/Ank-red/machirun/blob/prime/LICENSE" target="_blank" rel="noopener noreferrer"',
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
