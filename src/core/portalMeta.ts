/** ポータル共通の公開アプリ定義・外部リンク・ライセンス定数および HTML エスケープ関数 */

/** Machirun Navigator Web 版マップ URL */
export const NAVIGATOR_WEB_URL = "https://machirun-navigator.ank.red/";

/** Machirun Navigator デスクトップ版ダウンロード URL */
export const NAVIGATOR_DOWNLOAD_URL =
  "https://machirun-navigator.ank.red/download/";

/** Machirun Navigator 公式リポジトリ URL */
export const NAVIGATOR_REPO_URL =
  "https://github.com/Ank-red/machirun-navigator";

/** Machirun Driver 公式ダウンロード・使い方サイト URL */
export const DRIVER_SITE_URL = "https://machirun-driver.ank.red/";

/** Machirun Driver 公式リポジトリ URL */
export const DRIVER_REPO_URL = "https://github.com/Ank-red/machirun-driver";

/** Machirun Driver GitHub Releases 一覧 URL */
export const DRIVER_RELEASES_URL = `${DRIVER_REPO_URL}/releases`;

/** Machirun Explorer 公式ダウンロード・使い方サイト URL */
export const EXPLORER_SITE_URL = "https://machirun-explorer.ank.red/";

/** Machirun Explorer 公式リポジトリ URL */
export const EXPLORER_REPO_URL = "https://github.com/Ank-red/machirun-explorer";

/** プロジェクトライセンス識別子 */
export const LICENSE_ID = "GPL-3.0-only";

/** Copyleft 表記 */
export const COPYLEFT_NOTICE = "Copyleft 🄯 ANKRED All Rights Reversed.";

/** ポータルの公開アプリラインナップ定義（表示順で格納） */
export const MACHIRUN_PORTAL_APPS: readonly PortalAppEntry[] = [
  {
    id: "navigator",
    name: "Machirun Navigator",
    icon: "map",
    badge: "Web / PWA / デスクトップ",
    description:
      "町林市の路線・停留所・施設をすぐ確認・経路案内できる地図アプリです。",
    siteUrl: NAVIGATOR_WEB_URL,
    repoUrl: NAVIGATOR_REPO_URL,
    primaryLink: {
      label: "Web 版マップを開く",
      href: NAVIGATOR_WEB_URL,
      icon: "open_in_new",
    },
    secondaryLink: {
      label: "デスクトップ版",
      href: NAVIGATOR_DOWNLOAD_URL,
      icon: "download",
    },
  },
  {
    id: "driver",
    name: "Machirun Driver",
    icon: "directions_bus",
    badge: "Windows / Linux",
    description:
      "OptDia / OuDiaSecond 対応ダイヤ取込・車内 LCD 同期・音声案内・VR オーバーレイを備えた運転手向け車載器アプリです。",
    siteUrl: DRIVER_SITE_URL,
    repoUrl: DRIVER_REPO_URL,
    primaryLink: {
      label: "公式サイト・ダウンロード",
      href: DRIVER_SITE_URL,
      icon: "open_in_new",
    },
    secondaryLink: {
      label: "GitHub",
      href: DRIVER_REPO_URL,
      icon: "code",
    },
  },
  {
    id: "explorer",
    name: "Machirun Explorer",
    icon: "description",
    badge: "Windows / Linux",
    description:
      "現地調査写真の整理・汎用公文書 PDF 報告書生成・Discord テキスト出力・地図確認を備えた調査アプリです。",
    siteUrl: EXPLORER_SITE_URL,
    repoUrl: EXPLORER_REPO_URL,
    primaryLink: {
      label: "公式サイト・ダウンロード",
      href: EXPLORER_SITE_URL,
      icon: "open_in_new",
    },
    secondaryLink: {
      label: "GitHub",
      href: EXPLORER_REPO_URL,
      icon: "code",
    },
  },
];

/** ポータルカード内の外部リンク情報 */
export interface PortalAppLink {
  /** ボタンに表示するラベル文言 */
  readonly label: string;
  /** 遷移先の完全修飾 HTTPS URL（必ず `https://` 始まり） */
  readonly href: string;
  /** Material Symbols アイコン名 */
  readonly icon: string;
}

/** 公開アプリラインナップの 1 アプリ分の定義 */
export interface PortalAppEntry {
  /** アプリ識別子（ラインナップ内で一意） */
  readonly id: "navigator" | "driver" | "explorer";
  /** 表示用のアプリ名称 */
  readonly name: string;
  /** カード見出しに表示する Material Symbols アイコン名 */
  readonly icon: string;
  /** 対応環境を示す短いバッジ表記 */
  readonly badge: string;
  /** 利用者向けの機能概要説明文 */
  readonly description: string;
  /** 公式サイトまたは Web 版アプリの HTTPS URL（フッターリンク用） */
  readonly siteUrl: string;
  /** 公式 GitHub リポジトリの HTTPS URL（フッターリンク用） */
  readonly repoUrl: string;
  /** カード内の主要アクションリンク */
  readonly primaryLink: PortalAppLink;
  /** カード内の副次アクションリンク */
  readonly secondaryLink: PortalAppLink;
}

/**
 * HTML 属性値およびテキスト埋め込み向けに特殊文字をエスケープする。
 */
export function escapeHtmlAttr(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}
