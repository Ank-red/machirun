/** GitHub Releases API からの配布情報取得・アセット分類・更新履歴安全パース処理 */
import { compareReleaseSemver } from "@ankred/toolkit-ui/updater";
import type {
  InstallerPlatformKind,
  InstallerPlatformSpec,
  PortalAppEntry,
  ReleaseAssetEntry,
  ReleaseNoteBlock,
  ReleaseSummary,
} from "./types.ts";

/** GitHub Releases API ベース URL */
const GITHUB_API_ORIGIN = "https://api.github.com";

/** 1 リポジトリあたり取得する最大リリース件数 */
const RELEASES_PER_PAGE = 20;

/** 署名ファイルや自動更新マニフェストなど直接ダウンロード対象外とするパターン */
const EXCLUDED_ASSET_PATTERN = /(?:\.sig|^latest\.json)$/i;

/** インストーラ種別ごとの表示メタ情報レジストリ */
export const INSTALLER_PLATFORM_SPECS: Record<
  InstallerPlatformKind,
  InstallerPlatformSpec
> = {
  windows: {
    label: "Windows",
    detail: "x64 インストーラ (.exe / .msi)",
    icon: "desktop_windows",
    order: 1,
  },
  linux_appimage: {
    label: "Linux (AppImage)",
    detail: "単体実行ファイル (.AppImage)",
    icon: "terminal",
    order: 2,
  },
  linux_deb: {
    label: "Linux (Debian / Ubuntu)",
    detail: "パッケージ (.deb)",
    icon: "package_2",
    order: 3,
  },
  linux_rpm: {
    label: "Linux (Fedora / RHEL)",
    detail: "パッケージ (.rpm)",
    icon: "package_2",
    order: 4,
  },
  other: {
    label: "その他",
    detail: "配布アーカイブ・関連ファイル",
    icon: "archive",
    order: 5,
  },
};

/** プラットフォーム分類ルール一覧（上から順に一致判定） */
const PLATFORM_MATCH_RULES: readonly {
  readonly kind: InstallerPlatformKind;
  readonly pattern: RegExp;
}[] = [
  { kind: "windows", pattern: /(?:-setup\.exe|\.exe|\.msi)$/i },
  { kind: "linux_appimage", pattern: /\.AppImage$/i },
  { kind: "linux_deb", pattern: /\.deb$/i },
  { kind: "linux_rpm", pattern: /\.rpm$/i },
];

/** GitHub API リリースアセット最小受信型 */
interface GithubAssetDto {
  readonly name?: unknown;
  readonly browser_download_url?: unknown;
  readonly size?: unknown;
}

/** GitHub API リリース最小受信型 */
interface GithubReleaseDto {
  readonly id?: unknown;
  readonly tag_name?: unknown;
  readonly name?: unknown;
  readonly draft?: unknown;
  readonly prerelease?: unknown;
  readonly published_at?: unknown;
  readonly html_url?: unknown;
  readonly body?: unknown;
  readonly assets?: unknown;
}

/**
 * 対象リポジトリの GitHub Releases API エンドポイント URL を生成する。
 *
 * @param repoSlug `owner/repo` 形式のリポジトリ識別子
 * @returns Releases 一覧取得 API の HTTPS URL
 */
function buildReleasesApiUrl(repoSlug: string): string {
  return `${GITHUB_API_ORIGIN}/repos/${repoSlug}/releases?per_page=${RELEASES_PER_PAGE}`;
}

/**
 * アセットファイル名からインストーラのプラットフォーム種別を判定する。
 *
 * @param fileName GitHub Release アセットのファイル名
 * @returns 判定されたプラットフォーム種別
 */
export function classifyInstallerPlatform(
  fileName: string,
): InstallerPlatformKind {
  for (const rule of PLATFORM_MATCH_RULES) {
    if (rule.pattern.test(fileName)) {
      return rule.kind;
    }
  }
  return "other";
}

/**
 * ダウンロード URL が対象リポジトリの安全な GitHub HTTPS URL かを検証する。
 *
 * @param url 検証対象 URL 文字列
 * @param repoSlug `owner/repo` 形式のリポジトリ識別子
 * @returns 許可された HTTPS URL の場合は `true`
 */
export function isSafeGitHubReleaseUrl(url: string, repoSlug: string): boolean {
  try {
    const parsed = new URL(url);
    return (
      parsed.protocol === "https:" &&
      parsed.hostname === "github.com" &&
      parsed.pathname.toLowerCase().startsWith(`/${repoSlug.toLowerCase()}/`)
    );
  } catch {
    return false;
  }
}

/**
 * バイト数を読みやすい単位表記（B / KB / MB / GB）へ変換する。
 *
 * @param bytes バイト数（0 以上の有限数）
 * @returns フォーマット済みサイズ文字列
 */
export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return "0 B";
  }
  if (bytes < 1024) {
    return `${Math.round(bytes)} B`;
  }
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${kb.toFixed(1)} KB`;
  }
  const mb = kb / 1024;
  if (mb < 1024) {
    return `${mb.toFixed(1)} MB`;
  }
  const gb = mb / 1024;
  return `${gb.toFixed(2)} GB`;
}

/**
 * ISO 8601 日時文字列を日本語の日付表記（`YYYY年M月D日`）へ変換する。
 *
 * @param isoString ISO 8601 形式の日時文字列
 * @returns 日本語日付文字列。不正または空文字の場合は空文字
 */
export function formatReleaseDate(isoString: string): string {
  if (!isoString) {
    return "";
  }
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return "";
  }
  return new Intl.DateTimeFormat("ja-JP", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

function clampHeadingLevel(rawLevel: number): 2 | 3 | 4 {
  if (rawLevel <= 2) {
    return 2;
  }
  if (rawLevel === 3) {
    return 3;
  }
  return 4;
}

/**
 * リリースノート Markdown 本文を `{@html}` 不使用で描画できる安全なブロック配列へ変換する。
 *
 * @param rawBody GitHub Release の `body` 文字列
 * @returns 見出し・箇条書き・段落に構造化されたブロック一覧
 */
export function parseReleaseNotes(rawBody: string): ReleaseNoteBlock[] {
  const blocks: ReleaseNoteBlock[] = [];
  let pendingList: string[] = [];

  const flushList = (): void => {
    if (pendingList.length > 0) {
      blocks.push({ kind: "list", items: pendingList });
      pendingList = [];
    }
  };

  for (const rawLine of rawBody.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line === "---" || line === "***") {
      flushList();
      continue;
    }

    const headingMatch = /^(#{1,6})\s+(.+)$/.exec(line);
    if (headingMatch) {
      flushList();
      const rawLevel = (headingMatch[1] ?? "#").length;
      blocks.push({
        kind: "heading",
        level: clampHeadingLevel(rawLevel),
        text: stripInlineMarkdown(headingMatch[2] ?? ""),
      });
      continue;
    }

    const listMatch = /^[-*+]\s+(.+)$/.exec(line);
    if (listMatch) {
      pendingList.push(stripInlineMarkdown(listMatch[1] ?? ""));
      continue;
    }

    flushList();
    blocks.push({
      kind: "paragraph",
      text: stripInlineMarkdown(line),
    });
  }

  flushList();
  return blocks;
}

function normalizeReleaseAssets(
  rawAssets: unknown,
  repoSlug: string,
): ReleaseAssetEntry[] {
  if (!Array.isArray(rawAssets)) {
    return [];
  }
  const assets: ReleaseAssetEntry[] = [];
  for (const rawAsset of rawAssets) {
    if (!rawAsset || typeof rawAsset !== "object") {
      continue;
    }
    const assetDto = rawAsset as GithubAssetDto;
    const name = typeof assetDto.name === "string" ? assetDto.name.trim() : "";
    const downloadUrl =
      typeof assetDto.browser_download_url === "string"
        ? assetDto.browser_download_url.trim()
        : "";
    if (
      !name ||
      EXCLUDED_ASSET_PATTERN.test(name) ||
      !isSafeGitHubReleaseUrl(downloadUrl, repoSlug)
    ) {
      continue;
    }
    const sizeBytes =
      typeof assetDto.size === "number" && Number.isFinite(assetDto.size)
        ? Math.max(0, assetDto.size)
        : 0;
    assets.push({
      name,
      downloadUrl,
      sizeBytes,
      platform: classifyInstallerPlatform(name),
    });
  }
  assets.sort((a, b) => {
    const orderDiff =
      INSTALLER_PLATFORM_SPECS[a.platform].order -
      INSTALLER_PLATFORM_SPECS[b.platform].order;
    return orderDiff !== 0 ? orderDiff : a.name.localeCompare(b.name);
  });
  return assets;
}

/**
 * GitHub API の生リリース配列を検証・整形し、ドラフト除外・SemVer 降順ソート済みの一覧へ変換する。
 *
 * @param payload GitHub Releases API の JSON レスポンス
 * @param repoSlug 対象リポジトリ識別子（URL 安全検証に使用）
 * @returns 整形済みリリース一覧（SemVer 優先・非 SemVer タグは公開日時の新しい順）
 */
export function normalizeGithubReleases(
  payload: unknown,
  repoSlug: string,
): ReleaseSummary[] {
  if (!Array.isArray(payload)) {
    throw new Error("リリース情報の応答形式が正しくありません。");
  }

  const summaries: ReleaseSummary[] = [];
  for (const item of payload) {
    if (!item || typeof item !== "object") {
      continue;
    }
    const dto = item as GithubReleaseDto;
    if (dto.draft === true) {
      continue;
    }
    const tagName = typeof dto.tag_name === "string" ? dto.tag_name.trim() : "";
    const htmlUrl = typeof dto.html_url === "string" ? dto.html_url.trim() : "";
    if (!tagName || !isSafeGitHubReleaseUrl(htmlUrl, repoSlug)) {
      continue;
    }

    const title =
      typeof dto.name === "string" && dto.name.trim().length > 0
        ? dto.name.trim()
        : tagName;
    const publishedAt =
      typeof dto.published_at === "string" ? dto.published_at : "";
    const body = typeof dto.body === "string" ? dto.body : "";
    const id =
      typeof dto.id === "number" && Number.isFinite(dto.id)
        ? dto.id
        : summaries.length;

    summaries.push({
      id,
      tagName,
      title,
      prerelease: dto.prerelease === true,
      publishedAt,
      htmlUrl,
      assets: normalizeReleaseAssets(dto.assets, repoSlug),
      noteBlocks: parseReleaseNotes(body),
    });
  }

  summaries.sort((a, b) =>
    compareReleaseSemver(b.tagName, a.tagName, b.publishedAt, a.publishedAt),
  );
  return summaries;
}

/**
 * 指定アプリの公開リリース一覧を GitHub API から取得する。
 *
 * @param app 対象アプリ定義
 * @param options 通信関数・中断シグナルのDIオプション
 * @returns 非ドラフトリリース一覧
 */
export async function fetchAppReleases(
  app: PortalAppEntry,
  options: {
    readonly fetchImpl?: typeof fetch;
    readonly signal?: AbortSignal;
  } = {},
): Promise<ReleaseSummary[]> {
  const fetchFn = options.fetchImpl ?? fetch;
  const response = await fetchFn(buildReleasesApiUrl(app.repoSlug), {
    headers: {
      Accept: "application/vnd.github+json",
    },
    signal: options.signal,
  });

  if (!response.ok) {
    if (response.status === 403 || response.status === 429) {
      throw new Error(
        "一時的にアクセスが混み合っています。少し時間をおくか、GitHub Releases から直接入手してください。",
      );
    }
    throw new Error(
      `配布情報の取得に失敗しました（HTTP ${response.status}）。`,
    );
  }

  const payload: unknown = await response.json();
  return normalizeGithubReleases(payload, app.repoSlug);
}

/** インライン Markdown 記号（リンク・強調・バッククォート）を平易なテキストへ整える。 */
function stripInlineMarkdown(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/\*\*([^*]+)\*\*/g, "$1")
    .replace(/__([^_]+)__/g, "$1")
    .trim();
}
