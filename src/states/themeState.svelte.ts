/** ダーク／ライトテーマ状態管理とブランドカラー適用を行う Rune ストア */
import type { ThemeMode } from "../core/types.ts";

/** テーマ設定の localStorage 保存キー */
const THEME_STORAGE_KEY = "machirun-theme-mode";

/** Machirun ブランドカラー（Material Dynamic Colors シード） */
const BRAND_THEME_SEED = "#40804b";

/**
 * localStorage から保存済みテーマモードを安全に読み取る。
 */
function readSavedThemeMode(): ThemeMode | null {
  try {
    const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
    return raw === "dark" || raw === "light" ? raw : null;
  } catch {
    return null;
  }
}

/**
 * テーマモードを localStorage へ安全に永続化する。
 */
function saveThemeMode(mode: ThemeMode): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, mode);
  } catch {
    // ストレージ無効環境（プライベートブラウズ等）ではメモリ内状態のみ維持する
  }
}

/**
 * OS のカラーテーマ設定から既定のモードを判定する。
 */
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

/**
 * ポータル全体のダーク／ライトテーマ状態を管理するクラス。
 */
class ThemeState {
  /** 現在のカラーモード */
  mode = $state<ThemeMode>("light");

  /** ダークモード中か否か */
  isDark = $derived(this.mode === "dark");

  /** 切替ボタンのアイコン名 */
  toggleIcon = $derived(this.isDark ? "light_mode" : "dark_mode");

  /** 切替ボタンのアクセシブルラベル */
  toggleLabel = $derived(
    this.isDark ? "ライトモードへ切り替え" : "ダークモードへ切り替え",
  );

  /**
   * ページ起動時に保存済みテーマまたはシステム設定を復元し、ブランドカラーを適用する。
   */
  async initialize(): Promise<void> {
    const initialMode = readSavedThemeMode() ?? detectPreferredThemeMode();
    this.mode = initialMode;
    void ui("mode", initialMode);
    await ui("theme", BRAND_THEME_SEED);
  }

  /**
   * ダークモードとライトモードを切り替えて永続化する。
   */
  toggle(): void {
    const nextMode: ThemeMode = this.mode === "dark" ? "light" : "dark";
    this.mode = nextMode;
    void ui("mode", nextMode);
    saveThemeMode(nextMode);
  }
}

export const themeState = new ThemeState();
