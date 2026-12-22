/** History API ベースのクライアントサイド画面遷移とドキュメントタイトル同期を担う Rune ストア */
import {
  formatPageTitle,
  resolveRouteFromPathname,
} from "../core/portalMeta.ts";
import type { PortalRoute } from "../core/types.ts";

/**
 * ブラウザの現在パスを安全に取得する。
 */
function readCurrentPathname(): string {
  if (typeof window === "undefined") {
    return "/";
  }
  return window.location.pathname || "/";
}

/**
 * View Transitions API 対応かつ動き軽減設定オフの場合に限りトランジション付きで更新を実行する。
 */
function runWithViewTransition(update: () => void): void {
  const reducedMotion =
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const startTransition =
    typeof document !== "undefined"
      ? (
          document as Document & {
            startViewTransition?: (callback: () => void) => unknown;
          }
        ).startViewTransition
      : undefined;

  if (!reducedMotion && typeof startTransition === "function") {
    startTransition.call(document, update);
    return;
  }
  update();
}

/**
 * ポータル画面（`/`）とアプリ別ダウンロード画面（`/download/<app>/`）の遷移を管理するクラス。
 */
class RouterState {
  /** 現在表示中のルート */
  route = $state<PortalRoute>(resolveRouteFromPathname(readCurrentPathname()));

  /** `popstate` 監視が登録済みか否か */
  private listenerBound = false;

  /**
   * 初期タイトル反映とブラウザ戻る／進む監視を開始する。
   *
   * @returns 監視解除用のクリーンアップ関数
   */
  initialize(): () => void {
    this.syncDocumentTitle();
    if (typeof window === "undefined" || this.listenerBound) {
      return () => undefined;
    }

    const handlePopState = (): void => {
      const next = resolveRouteFromPathname(window.location.pathname);
      runWithViewTransition(() => {
        this.route = next;
        this.syncDocumentTitle();
      });
    };

    window.addEventListener("popstate", handlePopState);
    this.listenerBound = true;

    return () => {
      window.removeEventListener("popstate", handlePopState);
      this.listenerBound = false;
    };
  }

  /**
   * 同一オリジンの内部パスへ History API 経由で遷移する。
   *
   * @param path 遷移先パス（例: `"/"` または `"/download/driver/"`）
   */
  navigate(path: string): void {
    if (typeof window === "undefined") {
      return;
    }
    const targetUrl = new URL(path, window.location.origin);
    const nextRoute = resolveRouteFromPathname(targetUrl.pathname);

    if (
      window.location.pathname === targetUrl.pathname &&
      window.location.hash === targetUrl.hash
    ) {
      return;
    }

    window.history.pushState(null, "", targetUrl.pathname + targetUrl.hash);
    runWithViewTransition(() => {
      this.route = nextRoute;
      this.syncDocumentTitle();
      if (!targetUrl.hash) {
        window.scrollTo({ top: 0 });
      }
    });
  }

  /**
   * `<a>` クリックイベントを受け取り、通常左クリック時のみ SPA 遷移へ切り替える。
   *
   * @param event アンカー要素のクリックイベント
   * @param path 遷移先内部パス
   */
  handleLinkClick(event: MouseEvent, path: string): void {
    if (
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }
    event.preventDefault();
    this.navigate(path);
  }

  /**
   * 現在のルートに合わせて `document.title` を更新する。
   */
  private syncDocumentTitle(): void {
    if (typeof document !== "undefined") {
      document.title = formatPageTitle(this.route, __APP_TITLE__);
    }
  }
}

export const routerState = new RouterState();
