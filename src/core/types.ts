/** ポータル全体・ルーティング・ロゴ・配布リリース取得の共通ドメイン型定義 */

/** ポータル全体のカラーモード */
export type ThemeMode = "light" | "dark";

/** 公開アプリの識別子（URL `/download/<id>/` およびロゴ名と対応） */
export type PortalAppId = "navigator" | "driver" | "explorer";

/** ポータルカード／ダウンロード画面で扱うリンク遷移種別 */
export type PortalLinkKind = "spa" | "subapp" | "external";

/** ポータルカード内のアクションリンク定義 */
export interface PortalAppLink {
  /** ボタンに表示するラベル文言 */
  readonly label: string;
  /** 遷移先パス（内部ルート・サブアプリ）または完全修飾 HTTPS URL */
  readonly href: string;
  /** Material Symbols アイコン名 */
  readonly icon: string;
  /** 遷移方式（`spa`: History API、`subapp`: 同一ドメイン別アプリ、`external`: 外部新規タブ） */
  readonly kind: PortalLinkKind;
}

/** `public/Machirun_<App>.svg` のマスク描画・トリミング仕様 */
export interface BrandWordmarkSpec {
  /** ファイル名末尾の識別表記（`Driver` / `Navigator` / `Explorer`） */
  readonly fileStem: string;
  /** 1500x500 viewBox 内の実描画域幅（px 相当、既定は各ロゴの左右余白除外値） */
  readonly cropWidth: number;
  /** 1500x500 viewBox 内の実描画域高さ（px 相当、`y≈154..346` 基準で統一） */
  readonly cropHeight: number;
  /** ライトテーマ時のブランド濃色（16 進カラーコード） */
  readonly lightColor: string;
  /** ダークテーマ（`body.dark`）時の高コントラスト明色（16 進カラーコード） */
  readonly darkColor: string;
}

/** ダウンロードページに表示するアプリ固有情報 */
export interface PortalAppDownloadMeta {
  /** ダウンロードページおよび OGP description に使う簡潔な導入文 */
  readonly summary: string;
  /** 対応 OS 表記一覧 */
  readonly supportedOs: readonly string[];
  /** 主な特徴・機能の箇条書き */
  readonly highlights: readonly string[];
  /** 導入や更新に関する補足メモ */
  readonly note: string;
}

/** 公開アプリラインナップの 1 アプリ分の定義 */
export interface PortalAppEntry {
  /** アプリ識別子（ラインナップ内で一意） */
  readonly id: PortalAppId;
  /** 表示用のアプリ名称 */
  readonly name: string;
  /** カード見出し・ダウンロード画面に表示する Material Symbols アイコン名 */
  readonly icon: string;
  /** 対応環境を示す短いバッジ表記 */
  readonly badge: string;
  /** 利用者向けの機能概要説明文 */
  readonly description: string;
  /** 公式サイト配下の Web 版サブアプリパス（Web 版がある場合のみ） */
  readonly webAppPath?: string;
  /** ポータル内ダウンロードページパス（`/download/<id>/`） */
  readonly downloadPath: string;
  /** GitHub リポジトリ識別子（`owner/repo` 形式） */
  readonly repoSlug: string;
  /** 公式 GitHub リポジトリの HTTPS URL */
  readonly repoUrl: string;
  /** GitHub Releases 一覧ページの HTTPS URL */
  readonly releasesUrl: string;
  /** ブランドロゴ SVG のトリミング・配色仕様 */
  readonly wordmark: BrandWordmarkSpec;
  /** カード内の主要アクションリンク */
  readonly primaryLink: PortalAppLink;
  /** カード内の副次アクションリンク */
  readonly secondaryLink: PortalAppLink;
  /** ダウンロードページ表示用メタ情報 */
  readonly download: PortalAppDownloadMeta;
}

/** History API ルーターで解決される画面種別 */
export type PortalRoute =
  | {
      /** 総合ポータルトップ画面（`/`） */
      readonly kind: "portal";
    }
  | {
      /** アプリ別ダウンロード画面（`/download/<appId>/`） */
      readonly kind: "download";
      /** 対象アプリ識別子 */
      readonly appId: PortalAppId;
    };

/** リリースチャンネル（安定版またはプレリリースを含む最新版） */
export type ReleaseChannel = "stable" | "prerelease";

/** インストーラ配布アセットのプラットフォーム種別 */
export type InstallerPlatformKind =
  "windows" | "linux_deb" | "linux_rpm" | "linux_appimage" | "other";

/** インストーラプラットフォーム別の表示仕様 */
export interface InstallerPlatformSpec {
  /** UI 表示ラベル */
  readonly label: string;
  /** 補足ラベル（形式・推奨用途） */
  readonly detail: string;
  /** Material Symbols アイコン名 */
  readonly icon: string;
  /** 表示順（小さいほど上位） */
  readonly order: number;
}

/** GitHub Release に添付された配布インストーラ 1 件 */
export interface ReleaseAssetEntry {
  /** アセットファイル名 */
  readonly name: string;
  /** 検証済みの GitHub ダウンロード HTTPS URL */
  readonly downloadUrl: string;
  /** ファイルサイズ（バイト、0 以上） */
  readonly sizeBytes: number;
  /** 判定されたプラットフォーム種別 */
  readonly platform: InstallerPlatformKind;
}

/** 更新履歴 Markdown から安全に構造化したテキストブロック */
export type ReleaseNoteBlock =
  | {
      /** 見出し行 */
      readonly kind: "heading";
      /** 見出しレベル（2〜4） */
      readonly level: 2 | 3 | 4;
      /** 見出しテキスト（マークアップ記号除去済み） */
      readonly text: string;
    }
  | {
      /** 箇条書きリスト */
      readonly kind: "list";
      /** 箇条書き項目のプレーンテキスト一覧 */
      readonly items: readonly string[];
    }
  | {
      /** 通常段落 */
      readonly kind: "paragraph";
      /** 段落プレーンテキスト */
      readonly text: string;
    };

/** 1 リリース分の整形済み情報 */
export interface ReleaseSummary {
  /** リリース ID */
  readonly id: number;
  /** タグ名（例: `v1.0.2`） */
  readonly tagName: string;
  /** 表示名（未設定時はタグ名） */
  readonly title: string;
  /** プレリリースか否か */
  readonly prerelease: boolean;
  /** 公開日時（ISO 8601 文字列、不明時は空文字） */
  readonly publishedAt: string;
  /** GitHub Release ページの HTTPS URL */
  readonly htmlUrl: string;
  /** インストーラ配布アセット一覧（表示順ソート済み） */
  readonly assets: readonly ReleaseAssetEntry[];
  /** 安全に構造化された更新履歴本文ブロック */
  readonly noteBlocks: readonly ReleaseNoteBlock[];
}

/** リリース取得状態（Discriminated Union） */
export type ReleaseFetchState =
  | {
      /** 取得前または取得中 */
      readonly status: "loading";
    }
  | {
      /** 取得成功 */
      readonly status: "ready";
      /** 取得できた全非ドラフトリリース（新しい順） */
      readonly releases: readonly ReleaseSummary[];
      /** 最新安定版リリース（存在しない場合は `null`） */
      readonly latestStable: ReleaseSummary | null;
      /** 最新プレリリース（存在しない場合は `null`） */
      readonly latestPrerelease: ReleaseSummary | null;
    }
  | {
      /** 取得失敗 */
      readonly status: "error";
      /** 利用者向けエラー説明文 */
      readonly message: string;
    };
