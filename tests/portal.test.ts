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
  selectLatestStableReleaseTag,
  validatePortalHtmlBundle,
  validateSubAppBundle,
} from "../scripts/buildSubApps.ts";
import {
  applyDownloadMetaToHtml,
  COPYLEFT_NOTICE,
  escapeHtmlAttr,
  formatPageTitle,
  getPortalApp,
  isSafeHttpsUrl,
  LICENSE_ID,
  MACHIRUN_PORTAL_APPS,
  PORTAL_ORIGIN,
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

describe("エントリ HTML 構造（ank-verify web-entry 補完）", () => {
  it("index.html に div#app ラッパーがなく viewport ズーム阻害も存在しない", () => {
    const html = readFileSync(resolve(REPO_ROOT, "index.html"), "utf-8");
    expect(html).not.toContain('id="app"');
    expect(html).not.toContain("user-scalable=no");
    expect(html).not.toContain("maximum-scale=1");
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
      resolve(REPO_ROOT, "AGENTS.md"),
      resolve(REPO_ROOT, "README.md"),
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
      storage: null,
      fetchImpl: (async () =>
        new Response(JSON.stringify([]), {
          status: 200,
        })) as unknown as typeof fetch,
    });
    expect(okResult).toEqual([]);

    await expect(
      fetchAppReleases(driver, {
        storage: null,
        fetchImpl: (async () =>
          new Response("", { status: 429 })) as unknown as typeof fetch,
      }),
    ).rejects.toThrow("混み合っています");
  });

  it("fetchAppReleases が TTL キャッシュ・If-None-Match 304・429 時の Stale フォールバックでレート枠を保護する", async () => {
    const navigator = getPortalApp("navigator");
    const mem = new Map<string, string>();
    const storage = {
      getItem: (k: string) => mem.get(k) ?? null,
      setItem: (k: string, v: string) => {
        mem.set(k, v);
      },
    };
    const samplePayload = [
      {
        id: 101,
        tag_name: "v1.1.1",
        name: "v1.1.1",
        draft: false,
        prerelease: false,
        published_at: "2027-01-01T16:25:00Z",
        html_url:
          "https://github.com/Ank-red/machirun-navigator/releases/tag/v1.1.1",
        body: "- 移動ログの保持上限を改善",
        assets: [],
      },
    ];

    let callCount = 0;
    const seenIfNoneMatch: Array<string | null> = [];

    // 1 回目: 200 OK + ETag 保存
    const first = await fetchAppReleases(navigator, {
      storage,
      nowMs: 1_000_000,
      cacheTtlMs: 600_000,
      fetchImpl: (async (_input: RequestInfo | URL, init?: RequestInit) => {
        callCount += 1;
        seenIfNoneMatch.push(new Headers(init?.headers).get("If-None-Match"));
        return new Response(JSON.stringify(samplePayload), {
          status: 200,
          headers: { ETag: '"gh-etag-v111"' },
        });
      }) as unknown as typeof fetch,
    });
    expect(first).toHaveLength(1);
    expect(first[0]?.tagName).toBe("v1.1.1");
    expect(callCount).toBe(1);
    expect(seenIfNoneMatch[0]).toBeNull();

    // 2 回目: TTL 内は通信ゼロでキャッシュ返却
    const second = await fetchAppReleases(navigator, {
      storage,
      nowMs: 1_200_000,
      cacheTtlMs: 600_000,
      fetchImpl: (async () => {
        callCount += 1;
        return new Response("", { status: 500 });
      }) as unknown as typeof fetch,
    });
    expect(second[0]?.tagName).toBe("v1.1.1");
    expect(callCount).toBe(1);

    // 3 回目: TTL 経過後は If-None-Match を送信し 304 Not Modified でキャッシュ延長
    const third = await fetchAppReleases(navigator, {
      storage,
      nowMs: 1_700_000,
      cacheTtlMs: 600_000,
      fetchImpl: (async (_input: RequestInfo | URL, init?: RequestInit) => {
        callCount += 1;
        seenIfNoneMatch.push(new Headers(init?.headers).get("If-None-Match"));
        return new Response(null, { status: 304 });
      }) as unknown as typeof fetch,
    });
    expect(third[0]?.tagName).toBe("v1.1.1");
    expect(callCount).toBe(2);
    expect(seenIfNoneMatch[1]).toBe('"gh-etag-v111"');

    // 4 回目: さらに TTL 経過後に GitHub API が 429 レート制限を返しても Stale キャッシュへ安全にフォールバック
    const fourth = await fetchAppReleases(navigator, {
      storage,
      nowMs: 2_500_000,
      cacheTtlMs: 600_000,
      fetchImpl: (async () => {
        callCount += 1;
        return new Response("", { status: 429 });
      }) as unknown as typeof fetch,
    });
    expect(fourth[0]?.tagName).toBe("v1.1.1");
    expect(callCount).toBe(3);
  });

  it("旧メジャーの LTS パッチが後から公開されても SemVer 降順に整列する", () => {
    const releases = normalizeGithubReleases(
      [
        {
          id: 10,
          tag_name: "v1.4.9",
          prerelease: false,
          published_at: "2026-12-28T00:00:00Z",
          html_url:
            "https://github.com/Ank-red/machirun-driver/releases/tag/v1.4.9",
          assets: [],
        },
        {
          id: 11,
          tag_name: "v2.1.0-pre.1",
          prerelease: true,
          published_at: "2026-12-18T00:00:00Z",
          html_url:
            "https://github.com/Ank-red/machirun-driver/releases/tag/v2.1.0-pre.1",
          assets: [],
        },
        {
          id: 12,
          tag_name: "v2.1.0",
          prerelease: false,
          published_at: "2026-12-20T00:00:00Z",
          html_url:
            "https://github.com/Ank-red/machirun-driver/releases/tag/v2.1.0",
          assets: [],
        },
        {
          id: 13,
          tag_name: "v2.2.0-pre.1",
          prerelease: true,
          published_at: "2026-12-25T00:00:00Z",
          html_url:
            "https://github.com/Ank-red/machirun-driver/releases/tag/v2.2.0-pre.1",
          assets: [],
        },
      ],
      "Ank-red/machirun-driver",
    );

    expect(releases.map((r) => r.tagName)).toEqual([
      "v2.2.0-pre.1",
      "v2.1.0",
      "v2.1.0-pre.1",
      "v1.4.9",
    ]);
  });
});

describe("buildSubApps 検証ヘルパー", () => {
  it("assertSafeReleaseTag が危険な参照名を拒否する", () => {
    expect(assertSafeReleaseTag("v1.0.2")).toBe("v1.0.2");
    expect(() => assertSafeReleaseTag("--upload-pack=sh")).toThrow();
    expect(() => assertSafeReleaseTag("v1..2")).toThrow();
    expect(() => assertSafeReleaseTag("v1.0.2; rm -rf /")).toThrow();
  });

  it("selectLatestStableReleaseTag がドラフト・プレリリースを除外し最大 SemVer の安定版を選ぶ", () => {
    expect(
      selectLatestStableReleaseTag([
        {
          tag_name: "v1.0.9",
          draft: false,
          prerelease: false,
          published_at: "2026-12-28T00:00:00Z",
        },
        {
          tag_name: "v2.1.0-pre.1",
          draft: false,
          prerelease: true,
          published_at: "2026-12-27T00:00:00Z",
        },
        {
          tag_name: "v2.0.2",
          draft: false,
          prerelease: false,
          published_at: "2026-12-20T00:00:00Z",
        },
        {
          tag_name: "v9.0.0",
          draft: true,
          prerelease: false,
          published_at: "2026-12-29T00:00:00Z",
        },
      ]),
    ).toBe("v2.0.2");
    expect(selectLatestStableReleaseTag([])).toBeNull();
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
    const navigatorDir = join(distDir, "navigator");
    if (!existsSync(distDir) || !existsSync(navigatorDir)) {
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

    expect(existsSync(join(navigatorDir, "local-map"))).toBe(false);
    expect(validateSubAppBundle(navigatorDir).ok).toBe(true);
  });
});
