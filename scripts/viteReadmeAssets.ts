/** Vite ビルド時に README 内ローカル画像パスおよび相対リンクを解決する補助 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { extname, join, resolve, sep } from "node:path";
import type { Plugin } from "vite";

/** `README/img` 配下で配信・同梱する静的画像の拡張子別 Content-Type */
const MIME_TYPES: Record<string, string> = {
  ".svg": "image/svg+xml; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
  ".gif": "image/gif",
};

/** 開発・プレビューサーバーで処理する README 画像 URL の接頭辞 */
const README_IMG_PREFIX = "/README/img/";

/** 書き換え対象外の非相対リンクスキーム判定パターン */
const NON_RELATIVE_HREF_PATTERN =
  /^(?:https?:|mailto:|tel:|data:|javascript:)/i;

/** Vite Connect ミドルウェアが受け取る最小レスポンス型 */
interface ReadmeAssetResponse {
  statusCode: number;
  setHeader: (key: string, value: string) => void;
  end: (body: Buffer) => void;
}

/** Vite Connect ミドルウェア登録インターフェース */
interface ReadmeMiddlewareContainer {
  use: (
    handler: (
      req: { url?: string },
      res: ReadmeAssetResponse,
      next: () => void,
    ) => void,
  ) => void;
}

/**
 * README 変換済み HTML 内の相対ドキュメントリンク（`./README/*.md`、`./AGENTS.md`、`./LICENSE` 等）を
 * GitHub リポジトリ上の絶対 URL へ書き換え、外部リンク属性を補完する。
 *
 * @param html 変換済みの README HTML
 * @param repositoryUrl リポジトリのベース URL（`git+` 接頭辞および末尾 `.git` は自動除去）
 * @param branch 参照先ブランチ名（既定: `"prime"`）
 * @returns 相対リンク解決済みの HTML
 */
export function rewriteReadmeHtmlLinks(
  html: string,
  repositoryUrl: string,
  branch: string = "prime",
): string {
  const repoBase = repositoryUrl
    .trim()
    .replace(/^git\+/i, "")
    .replace(/\.git$/i, "")
    .replace(/\/+$/, "");
  if (!repoBase) {
    return html;
  }

  return html.replace(
    /<a\b([^>]*?)\bhref="([^"]+)"([^>]*)>/gi,
    (fullMatch, before: string, rawHref: string, after: string) => {
      const href = rawHref.trim();
      if (
        !href ||
        href.startsWith("#") ||
        NON_RELATIVE_HREF_PATTERN.test(href)
      ) {
        return fullMatch;
      }

      const normalized = href.replace(/^\.\//, "").replace(/^\/+/, "");
      if (!normalized) {
        return fullMatch;
      }

      const resolvedUrl = `${repoBase}/blob/${branch}/${normalized}`;
      const attrs = `${before}href="${resolvedUrl}"${after}`;
      const hasTarget = /\btarget\s*=/i.test(attrs);
      const hasRel = /\brel\s*=/i.test(attrs);
      const extraTarget = hasTarget ? "" : ' target="_blank"';
      const extraRel = hasRel ? "" : ' rel="noopener noreferrer"';
      return `<a${attrs}${extraTarget}${extraRel}>`;
    },
  );
}

/**
 * `createAppDefines` の結果に含まれる `__APP_README_HTML__` の相対リンクを書き換える。
 *
 * @param defines Vite の `define` マップ
 * @param repositoryUrl リポジトリのベース URL
 * @param branch 参照先ブランチ名（既定: `"prime"`）
 * @returns 相対リンク解決後の `define` マップ
 */
export function patchReadmeDefines<T extends Record<string, string>>(
  defines: T,
  repositoryUrl: string,
  branch: string = "prime",
): T {
  const rawJson = defines.__APP_README_HTML__;
  if (typeof rawJson !== "string") {
    return defines;
  }
  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (typeof parsed === "string") {
      return {
        ...defines,
        __APP_README_HTML__: JSON.stringify(
          rewriteReadmeHtmlLinks(parsed, repositoryUrl, branch),
        ),
      };
    }
  } catch {
    // パース不可時はそのまま返す
  }
  return defines;
}

/**
 * `README/img/` 配下の画像ファイルを開発サーバー・プレビューサーバーで配信し、
 * ビルド時にも出力先（`dist/README/img/`）へ同梱する Vite プラグインを生成する。
 *
 * @param projectRoot プロジェクトルートディレクトリ（`README/img/` を解決する起点）
 * @returns Vite プラグイン
 */
export function readmeAssetsPlugin(projectRoot: string): Plugin {
  const imgDir = resolve(projectRoot, "README", "img");

  return {
    name: "machirun-readme-assets",
    configureServer(server) {
      registerReadmeAssetMiddleware(server.middlewares, imgDir);
    },
    configurePreviewServer(server) {
      registerReadmeAssetMiddleware(server.middlewares, imgDir);
    },
    generateBundle() {
      let entries: string[] = [];
      try {
        entries = readdirSync(imgDir);
      } catch {
        return;
      }
      for (const name of entries) {
        const fullPath = join(imgDir, name);
        try {
          if (!statSync(fullPath).isFile()) {
            continue;
          }
          this.emitFile({
            type: "asset",
            fileName: `README/img/${name}`,
            source: readFileSync(fullPath),
          });
        } catch {
          // 読み込み不可ファイルは無視する
        }
      }
    },
  };
}

/**
 * `/README/img/<name>` リクエストをローカル `README/img/` から安全に配信するミドルウェアを登録する。
 *
 * @param middlewares Vite サーバーの Connect ミドルウェア登録先
 * @param imgDir 解決済みの `README/img/` 絶対パス
 */
function registerReadmeAssetMiddleware(
  middlewares: ReadmeMiddlewareContainer,
  imgDir: string,
): void {
  const normalizedBase = imgDir.endsWith(sep) ? imgDir : `${imgDir}${sep}`;

  middlewares.use((req, res, next) => {
    const reqUrl = (req.url ?? "").split("?", 1)[0] ?? "";
    const idx = reqUrl.indexOf(README_IMG_PREFIX);
    if (idx < 0) {
      next();
      return;
    }

    let relName = "";
    try {
      relName = decodeURIComponent(
        reqUrl.slice(idx + README_IMG_PREFIX.length),
      );
    } catch {
      next();
      return;
    }

    if (
      !relName ||
      relName.includes("..") ||
      relName.includes("/") ||
      relName.includes("\\")
    ) {
      next();
      return;
    }

    const fullPath = resolve(imgDir, relName);
    if (!fullPath.startsWith(normalizedBase)) {
      next();
      return;
    }

    try {
      const stat = statSync(fullPath);
      if (!stat.isFile()) {
        next();
        return;
      }
      const mime =
        MIME_TYPES[extname(relName).toLowerCase()] ??
        "application/octet-stream";
      res.statusCode = 200;
      res.setHeader("Content-Type", mime);
      res.end(readFileSync(fullPath));
    } catch {
      next();
    }
  });
}
