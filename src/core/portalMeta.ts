/** ポータル共通の公開アプリ定義・ルーティング解決・OGP 生成・URL/HTML 安全ユーティリティ */
import type { PortalAppEntry, PortalAppId, PortalRoute } from "./types.ts";

/** ポータルの公開ベース URL（末尾スラッシュなし） */
export const PORTAL_ORIGIN = "https://machirun.ank.red";

/** プロジェクトライセンス識別子 */
export const LICENSE_ID = "GPL-3.0-only";

/** Copyleft 表記 */
export const COPYLEFT_NOTICE = "Copyleft 🄯 ANKRED All Rights Reversed.";

/** ポータル本体および `/download/<app>/` の単一情報源定義（表示順で格納） */
export const MACHIRUN_PORTAL_APPS: readonly PortalAppEntry[] = [
  {
    id: "navigator",
    name: "Machirun Navigator",
    icon: "map",
    badge: "Web / PWA / デスクトップ",
    description:
      "町林市の路線・停留所・施設をブラウザやデスクトップですぐ確認・経路案内できる地図アプリです。",
    webAppPath: "/navigator/",
    downloadPath: "/download/navigator/",
    repoSlug: "Ank-red/machirun-navigator",
    repoUrl: "https://github.com/Ank-red/machirun-navigator",
    releasesUrl: "https://github.com/Ank-red/machirun-navigator/releases",
    wordmark: {
      fileStem: "Navigator",
      cropWidth: 1428,
      cropHeight: 196,
      lightColor: "#00497d",
      darkColor: "#96ccff",
    },
    primaryLink: {
      label: "Web 版マップを開く",
      href: "/navigator/",
      icon: "map",
      kind: "subapp",
    },
    secondaryLink: {
      label: "デスクトップ版",
      href: "/download/navigator/",
      icon: "download",
      kind: "spa",
    },
    download: {
      summary:
        "町林市の路線・停留所・施設確認と経路案内に対応するデスクトップ版（Windows / Linux）をダウンロードできます。ブラウザですぐ使える Web / PWA 版も同一サイト内で公開しています。",
      supportedOs: [
        "Windows 10 / 11 (x64 NSIS)",
        "Linux (x86_64 .deb / .rpm / AppImage)",
        "Web / PWA（ブラウザ）",
      ],
      highlights: [
        "クラウド地図からの最新ベクターレイヤー・道路網自動読み込み",
        "バス路線・停留所・施設の表示切替・検索・経路探索",
        "デスクトップ版では VRChat 現在地連携・SteamVR ミニマップ表示・自動更新に対応",
      ],
      note: "今後のリアルタイム運行位置案内（バスロケ）機能は Machirun Navigator 側へ統合予定です。",
    },
  },
  {
    id: "driver",
    name: "Machirun Driver",
    icon: "directions_bus",
    badge: "Windows / Linux",
    description:
      "ダイヤ取込・車内 LCD 同期・音声案内・VR オーバーレイを備えた運転手向け車載器アプリです。",
    downloadPath: "/download/driver/",
    repoSlug: "Ank-red/machirun-driver",
    repoUrl: "https://github.com/Ank-red/machirun-driver",
    releasesUrl: "https://github.com/Ank-red/machirun-driver/releases",
    wordmark: {
      fileStem: "Driver",
      cropWidth: 1220,
      cropHeight: 196,
      lightColor: "#005313",
      darkColor: "#86d98a",
    },
    primaryLink: {
      label: "ダウンロード",
      href: "/download/driver/",
      icon: "download",
      kind: "spa",
    },
    secondaryLink: {
      label: "GitHub",
      href: "https://github.com/Ank-red/machirun-driver",
      icon: "code",
      kind: "external",
    },
    download: {
      summary:
        "VRChat ワールド「町林市 - ドライブ＆フライト」のバス運転手・路線制作者向け車載器アプリ（Windows / Linux）をダウンロードできます。",
      supportedOs: [
        "Windows 10 / 11 (x64 NSIS)",
        "Linux (x86_64 .deb / .rpm / AppImage)",
      ],
      highlights: [
        "OptDia / OuDiaSecond ダイヤ読込・運行パターン自動判定・折り返し次便継続",
        "車内 LCD 合成・動画プレイヤー直接配信・マイク割り込み放送",
        "SteamVR オーバーレイ（手首・視界固定）および .mchrn 路線プリセット編集",
      ],
      note: "初回起動後の更新確認・安定版／プレリリース切替はアプリ内の「ソフトウェア情報」画面から行えます。",
    },
  },
  {
    id: "explorer",
    name: "Machirun Explorer",
    icon: "description",
    badge: "Windows / Linux",
    description:
      "現地調査写真の整理・汎用公文書 PDF 報告書生成・Discord テキスト出力・地図確認を備えた調査アプリです。",
    downloadPath: "/download/explorer/",
    repoSlug: "Ank-red/machirun-explorer",
    repoUrl: "https://github.com/Ank-red/machirun-explorer",
    releasesUrl: "https://github.com/Ank-red/machirun-explorer/releases",
    wordmark: {
      fileStem: "Explorer",
      cropWidth: 1332,
      cropHeight: 196,
      lightColor: "#1e3700",
      darkColor: "#b5d98a",
    },
    primaryLink: {
      label: "ダウンロード",
      href: "/download/explorer/",
      icon: "download",
      kind: "spa",
    },
    secondaryLink: {
      label: "GitHub",
      href: "https://github.com/Ank-red/machirun-explorer",
      icon: "code",
      kind: "external",
    },
    download: {
      summary:
        "VRChat 向けの現地調査報告書 PDF 作成・Discord テキスト出力・地図閲覧・簡略 VR オーバーレイを備えたデスクトップアプリ（Windows / Linux）をダウンロードできます。",
      supportedOs: [
        "Windows 10 / 11 (x64 NSIS)",
        "Linux (x86_64 .deb / .rpm / AppImage)",
      ],
      highlights: [
        "事前セッション不要の A4 公文書スタイル PDF 報告書オフライン生成",
        "Discord 貼り付け用 Markdown テキストのワンクリックコピー",
        "クラウド地図閲覧・VRChat 現在地連携・非破壊の写真整理",
      ],
      note: "元写真フォルダへは一切書き込まず、控え保存時にメタデータを自動除去します。",
    },
  },
];

/** アプリ ID から定義へ O(1) で引くルックアップマップ */
const PORTAL_APP_MAP: ReadonlyMap<string, PortalAppEntry> = new Map(
  MACHIRUN_PORTAL_APPS.map((app) => [app.id, app]),
);

/** `/download/<id>` および `/download/<id>/` に一致するルート解析パターン */
const DOWNLOAD_PATH_PATTERN = /^\/download\/([a-z0-9-]+)\/?$/;

/**
 * アプリ ID が公開定義に存在するか判定し、該当エントリを返す。
 *
 * @param id 判定対象の識別子
 * @returns 公開アプリ定義。未知の識別子の場合は `null`
 */
export function resolvePortalAppById(id: string): PortalAppEntry | null {
  return PORTAL_APP_MAP.get(id) ?? null;
}

/**
 * アプリ ID を安全に取得する（UI 内部など確定済み ID 向け）。
 *
 * @param id 公開アプリ識別子
 * @returns 公開アプリ定義
 */
export function getPortalApp(id: PortalAppId): PortalAppEntry {
  const entry = PORTAL_APP_MAP.get(id);
  if (!entry) {
    throw new Error(`未定義のポータルアプリ識別子です: ${id}`);
  }
  return entry;
}

/**
 * URL パス名からポータル内ルートを解決する。
 *
 * `/download/<app>` および `/download/<app>/` の双方を受け付け、
 * 未知のアプリ名やその他パスはトップ画面（`portal`）へフォールバックする。
 *
 * @param pathname `location.pathname` 相当のパス文字列
 * @returns 解決済みルート情報
 */
export function resolveRouteFromPathname(pathname: string): PortalRoute {
  const normalized = pathname.trim() || "/";
  const match = DOWNLOAD_PATH_PATTERN.exec(normalized);
  if (match) {
    const appId = match[1] ?? "";
    const entry = resolvePortalAppById(appId);
    if (entry) {
      return { kind: "download", appId: entry.id };
    }
  }
  return { kind: "portal" };
}

/**
 * ルートに応じた `<title>` 文字列を生成する。
 *
 * @param route 対象ルート
 * @param appTitle サイト標準タイトル（既定: `"Machirun"`）
 * @returns ページタイトル文字列
 */
export function formatPageTitle(
  route: PortalRoute,
  appTitle: string = "Machirun",
): string {
  if (route.kind === "download") {
    const app = getPortalApp(route.appId);
    return `${app.name} ダウンロード | ${appTitle}`;
  }
  return `${appTitle} — 町林市総合ポータル`;
}

/**
 * 文字列が完全修飾 HTTPS URL かを検証する。
 *
 * @param url 検証対象文字列
 * @returns `https:` スキームの妥当な URL の場合は `true`
 */
export function isSafeHttpsUrl(url: string): boolean {
  try {
    return new URL(url).protocol === "https:";
  } catch {
    return false;
  }
}

/**
 * HTML 属性値およびテキスト埋め込み向けに特殊文字をエスケープする。
 *
 * @param value エスケープ対象文字列
 * @returns 無害化済み文字列
 */
export function escapeHtmlAttr(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

/**
 * ベース HTML 内の `<title>`・description・OGP メタタグを指定アプリ向けに置換する。
 *
 * 静的出力（`dist/download/<app>/index.html`）生成時に使用し、
 * 直リンクおよび SNS / Discord 埋め込みに正しいアプリ別メタ情報を返す。
 *
 * @param baseHtml ビルド済み `dist/index.html` の全文
 * @param app 対象アプリ定義
 * @param options ベース URL・サイト名の任意の差し替え設定
 * @returns メタタグ置換済みの HTML 文字列
 */
export function applyDownloadMetaToHtml(
  baseHtml: string,
  app: PortalAppEntry,
  options: { readonly origin?: string; readonly siteName?: string } = {},
): string {
  const origin = (options.origin ?? PORTAL_ORIGIN).replace(/\/+$/, "");
  const siteName = options.siteName ?? "Machirun";
  const pageTitle = formatPageTitle(
    { kind: "download", appId: app.id },
    siteName,
  );
  const pageUrl = `${origin}${app.downloadPath}`;
  const description = app.download.summary;

  return baseHtml
    .replace(
      /<title>[^<]*<\/title>/i,
      `<title>${escapeHtmlAttr(pageTitle)}</title>`,
    )
    .replace(
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${escapeHtmlAttr(description)}" />`,
    )
    .replace(
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${escapeHtmlAttr(pageTitle)}" />`,
    )
    .replace(
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${escapeHtmlAttr(description)}" />`,
    )
    .replace(
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:url" content="${escapeHtmlAttr(pageUrl)}" />`,
    );
}
