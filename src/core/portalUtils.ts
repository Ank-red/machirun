/** Machirun Driver 公式ダウンロード・使い方サイト URL */
export const DRIVER_SITE_URL = "https://ank-red.github.io/machirun-driver/";

/** Machirun Driver 公式リポジトリ URL */
export const DRIVER_REPO_URL = "https://github.com/Ank-red/machirun-driver";

/** Machirun Driver GitHub Releases 一覧 URL */
export const DRIVER_RELEASES_URL = `${DRIVER_REPO_URL}/releases`;

/** プロジェクトライセンス識別子 */
export const LICENSE_ID = "GPL-3.0-only";

/** Copyleft 表記 */
export const COPYLEFT_NOTICE = "Copyleft 🄯 ANKRED All Rights Reversed.";

/** 安全なディレクトリパス（拡張子なし・パストラバーサル禁止・先頭単一スラッシュのみ） */
const SAFE_DIR_PATH_PATTERN = /^\/[a-zA-Z0-9_-]+(?:\/[a-zA-Z0-9_-]+)*$/;

/** `/map/` 注入識別用マーカー */
const MAP_PORTAL_BACK_ID = "machirun-portal-back";

/** `/map/` へ注入するフルスクリーン表示および単独アクセス時の戻り導線 CSS */
const MAP_INJECT_STYLE = `<style>
html, body { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; }
#map { width: 100vw !important; height: 100vh !important; }
#${MAP_PORTAL_BACK_ID} {
  display: none;
  align-items: center;
  gap: 0.4rem;
  position: fixed;
  top: 0.6rem;
  left: 0.6rem;
  z-index: 1000;
  padding: 0.45rem 0.9rem;
  border-radius: 9999px;
  background-color: #14532d;
  color: #ffffff;
  border: 1px solid rgba(255, 255, 255, 0.28);
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.28);
  font-family: "Noto Sans JP", "Hiragino Sans", "Yu Gothic UI", "Meiryo", system-ui, sans-serif;
  font-size: 0.875rem;
  font-weight: 600;
  line-height: 1.25;
  text-decoration: none;
}
#${MAP_PORTAL_BACK_ID}:hover {
  background-color: #166534;
}
#${MAP_PORTAL_BACK_ID}:focus-visible {
  outline: 3px solid #facc15;
  outline-offset: 2px;
}
body.machirun-map-standalone #${MAP_PORTAL_BACK_ID} {
  display: inline-flex;
}
body.machirun-map-standalone #top-left-container {
  top: 3.1rem;
}
</style></head>`;

/** `/map/` 直接アクセス時のみ左上に戻り導線を表示する HTML とスクリプト */
const MAP_INJECT_BODY = `<a id="${MAP_PORTAL_BACK_ID}" href="/" aria-label="Machirun ポータルへ戻る"><span aria-hidden="true">←</span><span>Machirun ポータルへ戻る</span></a>
<script>(function(){try{if(window.self===window.top){document.body.classList.add("machirun-map-standalone");}}catch(_e){}})();</script>
</body>`;

/**
 * ASCII 制御文字（0x00〜0x1F, 0x7F）が含まれているか判定する。
 */
function hasControlCharacters(value: string): boolean {
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) {
      return true;
    }
  }
  return false;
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

/**
 * 開発サーバー用の末尾スラッシュ補完リダイレクト先を安全に解決する。
 *
 * プロトコル相対 URL（`//download` 等）、絶対 URL、`..` を含むパス、
 * バックスラッシュ、制御文字を含む入力はすべて拒否して `null` を返す。
 */
export function resolveSafeTrailingSlashRedirect(
  rawUrl: string | undefined,
): string | null {
  if (!rawUrl || hasControlCharacters(rawUrl)) {
    return null;
  }

  // フラグメントやバックスラッシュを含む異常入力を拒否
  if (rawUrl.includes("\\") || rawUrl.includes("#")) {
    return null;
  }

  const queryIndex = rawUrl.indexOf("?");
  const pathname = queryIndex >= 0 ? rawUrl.slice(0, queryIndex) : rawUrl;
  const query = queryIndex >= 0 ? rawUrl.slice(queryIndex + 1) : "";

  // プロトコル相対 URL（//...）や複数連続スラッシュ、末尾スラッシュ付き、ルート直下、ドット含みを拒否
  if (
    !pathname.startsWith("/") ||
    pathname.startsWith("//") ||
    pathname === "/" ||
    pathname.endsWith("/") ||
    pathname.includes(".") ||
    pathname.includes("//")
  ) {
    return null;
  }

  // パーセントエンコードされた区切り文字やパストラバーサルも拒否するため厳格な文字種のみ許可
  if (!SAFE_DIR_PATH_PATTERN.test(pathname)) {
    return null;
  }

  return query ? `${pathname}/?${query}` : `${pathname}/`;
}

/**
 * `public/map/index.html` の元ファイルを改変せずに、フルスクリーン化・ズーム制限解除・
 * 直接アクセス時のポータル戻りリンクを注入する。
 */
export function patchMapHtml(html: string): string {
  let patched = html
    .replace(
      /<meta\s+name="viewport"\s+content="[^"]*"\s*\/?>/i,
      '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">',
    )
    .replace("<title></title>", "<title>町林市マップ - Machirun</title>");

  if (!patched.includes(MAP_PORTAL_BACK_ID)) {
    if (patched.includes("</head>")) {
      patched = patched.replace("</head>", MAP_INJECT_STYLE);
    }
    if (patched.includes("</body>")) {
      patched = patched.replace("</body>", MAP_INJECT_BODY);
    }
  }

  return patched;
}
