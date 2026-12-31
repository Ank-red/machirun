/** ダーク／ライトテーマ状態管理とブランドカラー適用を行う Rune ストア */
import { applySeedThemeToDocument, ThemeController } from "aquarim";
import type { ThemeMode } from "../core/types.ts";

/** テーマ設定の localStorage 保存キー */
const THEME_STORAGE_KEY = "machirun-theme-mode";

/** Machirun ブランドカラー（Material 3 HCT シード） */
const BRAND_THEME_SEED = "#40804b";

function detectPreferredThemeMode(): ThemeMode {
  if (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  ) {
    return "dark";
  }
  return "light";
}

function syncDocumentThemeAttr(mode: ThemeMode): void {
  if (typeof document !== "undefined" && document.documentElement) {
    document.documentElement.dataset["theme"] = mode;
  }
}

/** ポータル全体のダーク／ライトテーマ状態を管理するクラス。 */
class ThemeState {
  /** 現在のカラーモード */
  mode = $state<ThemeMode>("light");

  /** ダークモード中か否か */
  readonly isDark = $derived(this.mode === "dark");

  /** 切替ボタンのアイコン名 */
  readonly toggleIcon = $derived(this.isDark ? "light_mode" : "dark_mode");

  /** 切替ボタンのアクセシブルラベル */
  readonly toggleLabel = $derived(
    this.isDark ? "ライトモードへ切り替え" : "ダークモードへ切り替え",
  );

  private readonly controller = new ThemeController({
    storageKey: THEME_STORAGE_KEY,
    defaultMode: detectPreferredThemeMode(),
    allowSystem: false,
    defaultSeedColor: BRAND_THEME_SEED,
  });

  /** ページ起動時に保存済みテーマまたはシステム設定を復元し、ブランドカラーを適用する。 */
  initialize(): void {
    const restored = this.controller.restore();
    const resolved: ThemeMode = restored === "dark" ? "dark" : "light";
    this.mode = resolved;
    applySeedThemeToDocument(BRAND_THEME_SEED);
    syncDocumentThemeAttr(resolved);
  }

  /** ダークモードとライトモードを切り替えて永続化する。 */
  toggle(): void {
    const next = this.controller.cycle();
    const resolved: ThemeMode = next.resolved === "dark" ? "dark" : "light";
    this.mode = resolved;
    syncDocumentThemeAttr(resolved);
  }
}

export const themeState = new ThemeState();
