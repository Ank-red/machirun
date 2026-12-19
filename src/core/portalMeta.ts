/** ポータル共通の外部リンク・ライセンス定数および HTML エスケープ関数 */

/** Machirun Driver 公式ダウンロード・使い方サイト URL */
export const DRIVER_SITE_URL = "https://machirun-driver.ank.red/";

/** Machirun Driver 公式リポジトリ URL */
export const DRIVER_REPO_URL = "https://github.com/Ank-red/machirun-driver";

/** Machirun Driver GitHub Releases 一覧 URL */
export const DRIVER_RELEASES_URL = `${DRIVER_REPO_URL}/releases`;

/** プロジェクトライセンス識別子 */
export const LICENSE_ID = "GPL-3.0-only";

/** Copyleft 表記 */
export const COPYLEFT_NOTICE = "Copyleft 🄯 ANKRED All Rights Reversed.";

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
