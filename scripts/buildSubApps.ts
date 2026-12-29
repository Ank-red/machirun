/**
 * サブアプリ（Machirun Navigator Web / PWA 版）を最新安定版リリースからビルドし `dist/navigator/`
 * へ統合するスクリプト
 */
import {
  cpSync,
  existsSync,
  mkdtempSync,
  readdirSync,
  readFileSync,
  rmSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { compareReleaseSemver } from "@ankred/toolkit-ui/updater";

/** 同梱対象サブアプリの GitHub リポジトリ識別子 */
const NAVIGATOR_REPO_SLUG = "Ank-red/machirun-navigator";

/** 同梱対象サブアプリの公開 Git URL */
const NAVIGATOR_GIT_URL = `https://github.com/${NAVIGATOR_REPO_SLUG}.git`;

/** ポータル配下での公開ベースパス */
const NAVIGATOR_BASE_PATH = "/navigator/";

/** 安全な Git タグ／参照名のみ許可するパターン */
const SAFE_GIT_REF_PATTERN = /^[A-Za-z0-9._-]+$/;

/** ビルド後の `dist/navigator/` に必須なファイル一覧 */
const REQUIRED_BUNDLE_FILES: readonly string[] = [
  "index.html",
  "manifest.webmanifest",
  "sw.js",
];

/** インライン `<script>`（`src` 属性を持たない実行スクリプト）検出パターン */
const INLINE_SCRIPT_PATTERN =
  /<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;

/** サブアプリ検証結果 */
export interface SubAppValidationResult {
  /** 必須ファイルが揃い、禁止ディレクトリおよびインラインスクリプトが無い場合 `true` */
  readonly ok: boolean;
  /** 検知されたエラー一覧 */
  readonly errors: readonly string[];
}

/**
 * リリースタグ／ブランチ名が安全な文字列かを検証する。
 *
 * @param ref 検証対象の Git ref 文字列
 * @returns 正規化後の安全な ref 文字列
 */
export function assertSafeReleaseTag(ref: string): string {
  const trimmed = ref.trim();
  if (
    !trimmed ||
    trimmed.startsWith("-") ||
    trimmed.includes("..") ||
    !SAFE_GIT_REF_PATTERN.test(trimmed)
  ) {
    throw new Error(`不正なリリースタグ名です: ${ref}`);
  }
  return trimmed;
}

/**
 * HTML 内に実行可能なインライン `<script>`（`src` 属性なし）が含まれているかを判定する。
 *
 * @param html 検査対象の HTML 文字列
 * @returns 空でないインラインスクリプトが存在する場合 `true`
 */
export function hasInlineScript(html: string): boolean {
  INLINE_SCRIPT_PATTERN.lastIndex = 0;
  let match: RegExpExecArray | null = INLINE_SCRIPT_PATTERN.exec(html);
  while (match !== null) {
    const body = (match[1] ?? "").trim();
    if (body.length > 0) {
      return true;
    }
    match = INLINE_SCRIPT_PATTERN.exec(html);
  }
  return false;
}

/**
 * `dist/navigator/` のビルド成果物が公開要件および CSP 整合を満たしているかを検証する。
 *
 * @param bundleDir 検証対象ディレクトリ（例: `dist/navigator`）
 * @returns 検証結果オブジェクト
 */
export function validateSubAppBundle(
  bundleDir: string,
): SubAppValidationResult {
  const errors: string[] = [];

  for (const relPath of REQUIRED_BUNDLE_FILES) {
    const target = join(bundleDir, relPath);
    if (!existsSync(target)) {
      errors.push(`必須ファイルが見つかりません: ${relPath}`);
    }
  }

  if (existsSync(join(bundleDir, "local-map"))) {
    errors.push(
      "未公開ローカル地図ディレクトリ（local-map）が混入しています。",
    );
  }

  const indexPath = join(bundleDir, "index.html");
  if (existsSync(indexPath)) {
    const indexHtml = readFileSync(indexPath, "utf-8");
    if (hasInlineScript(indexHtml)) {
      errors.push(
        "dist/navigator/index.html にインラインスクリプトが含まれています（CSP script-src 'self' 違反）。",
      );
    }
    if (!indexHtml.includes(`${NAVIGATOR_BASE_PATH}assets/`)) {
      errors.push(
        `dist/navigator/index.html のアセット参照が ${NAVIGATOR_BASE_PATH} 基準になっていません。`,
      );
    }
  }

  const manifestPath = join(bundleDir, "manifest.webmanifest");
  if (existsSync(manifestPath)) {
    const manifestText = readFileSync(manifestPath, "utf-8");
    try {
      const parsed = JSON.parse(manifestText) as {
        start_url?: unknown;
        scope?: unknown;
      };
      if (parsed.start_url !== NAVIGATOR_BASE_PATH) {
        errors.push(
          `manifest.webmanifest の start_url が ${NAVIGATOR_BASE_PATH} ではありません: ${String(parsed.start_url)}`,
        );
      }
      if (parsed.scope !== NAVIGATOR_BASE_PATH) {
        errors.push(
          `manifest.webmanifest の scope が ${NAVIGATOR_BASE_PATH} ではありません: ${String(parsed.scope)}`,
        );
      }
    } catch {
      errors.push("manifest.webmanifest が有効な JSON ではありません。");
    }
  }

  return { ok: errors.length === 0, errors };
}

/**
 * ポータル本体のビルド後 HTML（`dist/index.html` および `dist/download/<app>/index.html`）に
 * インライン `<script>` が混入していないことを検証する。
 *
 * @param distDir ポータル全体のビルド出力ディレクトリ（例: `dist`）
 * @returns 検証結果オブジェクト
 */
export function validatePortalHtmlBundle(
  distDir: string,
): SubAppValidationResult {
  const errors: string[] = [];
  const targets: string[] = ["index.html"];

  const downloadDir = join(distDir, "download");
  if (existsSync(downloadDir)) {
    for (const entry of readdirSync(downloadDir, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        targets.push(join("download", entry.name, "index.html"));
      }
    }
  } else {
    errors.push("download/ 出力ディレクトリが見つかりません。");
  }

  for (const relPath of targets) {
    const htmlPath = join(distDir, relPath);
    if (!existsSync(htmlPath)) {
      errors.push(`必須 HTML ファイルが見つかりません: ${relPath}`);
      continue;
    }
    const html = readFileSync(htmlPath, "utf-8");
    if (hasInlineScript(html)) {
      errors.push(
        `dist/${relPath.replaceAll("\\", "/")} にインラインスクリプトが含まれています（CSP script-src 'self' 違反）。`,
      );
    }
  }

  return { ok: errors.length === 0, errors };
}

/**
 * GitHub Releases 一覧ペイロードから非ドラフト・非プレリリースの最大 SemVer タグを選定する。
 *
 * @param payload GitHub `/releases` API の JSON 配列
 * @returns 安全検証済みの最新安定版タグ（該当なし時は `null`）
 */
export function selectLatestStableReleaseTag(payload: unknown): string | null {
  if (!Array.isArray(payload)) return null;
  const candidates: { tagName: string; publishedAt: string }[] = [];
  for (const item of payload) {
    if (!item || typeof item !== "object") continue;
    const dto = item as {
      draft?: unknown;
      prerelease?: unknown;
      tag_name?: unknown;
      published_at?: unknown;
    };
    if (dto.draft === true || dto.prerelease === true) continue;
    if (typeof dto.tag_name !== "string") continue;
    const trimmed = dto.tag_name.trim();
    if (!trimmed) continue;
    candidates.push({
      tagName: assertSafeReleaseTag(trimmed),
      publishedAt: typeof dto.published_at === "string" ? dto.published_at : "",
    });
  }
  if (candidates.length === 0) return null;
  candidates.sort((a, b) =>
    compareReleaseSemver(b.tagName, a.tagName, b.publishedAt, a.publishedAt),
  );
  return candidates[0]?.tagName ?? null;
}

/** GitHub API から `Ank-red/machirun-navigator` の最新安定版リリースタグ（SemVer 最大）を取得する。 */
async function resolveLatestNavigatorTag(): Promise<string> {
  const override = process.env["MACHIRUN_NAVIGATOR_REF"]?.trim();
  if (override) {
    return assertSafeReleaseTag(override);
  }

  const token =
    process.env["GITHUB_TOKEN"]?.trim() ||
    process.env["GH_TOKEN"]?.trim() ||
    "";
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "machirun-portal-build",
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const listResponse = await fetch(
    `https://api.github.com/repos/${NAVIGATOR_REPO_SLUG}/releases?per_page=20`,
    { headers },
  );
  if (listResponse.ok) {
    const selected = selectLatestStableReleaseTag(await listResponse.json());
    if (selected) {
      return selected;
    }
  }

  const response = await fetch(
    `https://api.github.com/repos/${NAVIGATOR_REPO_SLUG}/releases/latest`,
    { headers },
  );
  if (!response.ok) {
    throw new Error(
      `${NAVIGATOR_REPO_SLUG} の最新安定版リリースタグ取得に失敗しました（HTTP ${response.status}）。`,
    );
  }

  const data = (await response.json()) as { tag_name?: unknown };
  if (typeof data.tag_name !== "string") {
    throw new Error(
      `${NAVIGATOR_REPO_SLUG} の最新リリース応答に tag_name がありません。`,
    );
  }
  return assertSafeReleaseTag(data.tag_name);
}

/** 外部コマンドを同期実行し、非ゼロ終了時に例外を送出する。 */
function runStep(
  command: readonly string[],
  options: {
    readonly cwd: string;
    readonly env?: Record<string, string | undefined>;
    readonly label: string;
  },
): void {
  const proc = Bun.spawnSync([...command], {
    cwd: options.cwd,
    env: options.env ?? process.env,
    stdout: "inherit",
    stderr: "inherit",
  });
  if (proc.exitCode !== 0) {
    throw new Error(
      `${options.label} に失敗しました（終了コード: ${proc.exitCode}）。`,
    );
  }
}

/** サブアプリをビルドして `dist/navigator/` へ統合配備し、成果物を検証する。 */
async function buildSubApps(): Promise<void> {
  const projectRoot = resolve(import.meta.dir, "..");
  const targetDir = resolve(projectRoot, "dist", "navigator");
  const ref = await resolveLatestNavigatorTag();
  const tempRoot = mkdtempSync(join(tmpdir(), "machirun-navigator-build-"));

  console.log(
    `[buildSubApps] ${NAVIGATOR_REPO_SLUG} (${ref}) を一時ディレクトリへ取得してビルドします...`,
  );

  try {
    runStep(
      [
        "git",
        "clone",
        "--depth",
        "1",
        "--branch",
        ref,
        NAVIGATOR_GIT_URL,
        tempRoot,
      ],
      { cwd: projectRoot, label: `${NAVIGATOR_REPO_SLUG} shallow clone` },
    );
    runStep(["bun", "install", "--frozen-lockfile"], {
      cwd: tempRoot,
      label: "machirun-navigator 依存インストール",
    });
    runStep(["bun", "run", "build"], {
      cwd: tempRoot,
      env: {
        ...process.env,
        VITE_BASE_PATH: NAVIGATOR_BASE_PATH,
      },
      label: "machirun-navigator Web/PWA ビルド",
    });

    const sourceDist = join(tempRoot, "dist");
    if (!existsSync(sourceDist)) {
      throw new Error(
        "machirun-navigator のビルド出力 dist/ が生成されませんでした。",
      );
    }

    rmSync(targetDir, { recursive: true, force: true });
    cpSync(sourceDist, targetDir, { recursive: true });
    rmSync(join(targetDir, "local-map"), { recursive: true, force: true });
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }

  const portalValidation = validatePortalHtmlBundle(
    resolve(projectRoot, "dist"),
  );
  if (!portalValidation.ok) {
    throw new Error(
      `dist/ のポータル HTML 検証に失敗しました:\n- ${portalValidation.errors.join("\n- ")}`,
    );
  }

  const validation = validateSubAppBundle(targetDir);
  if (!validation.ok) {
    throw new Error(
      `dist/navigator/ の検証に失敗しました:\n- ${validation.errors.join("\n- ")}`,
    );
  }

  console.log(
    `[buildSubApps] ${NAVIGATOR_REPO_SLUG} (${ref}) を dist/navigator/ へ統合・検証完了しました。`,
  );
}

if (import.meta.main) {
  try {
    await buildSubApps();
  } catch (err) {
    console.error(
      `[buildSubApps][エラー] ${err instanceof Error ? err.message : String(err)}`,
    );
    process.exit(1);
  }
}
