# ARCHITECTURE — machirun

> 本ドキュメントは `ank-architecture` により自動生成されます。手動追記は `<!-- manual:start -->` 〜 `<!-- manual:end -->` 内に記載してください。

## 1. 戦区サマリー & レイヤー別モジュール一覧

- 解析対象モジュール数: **11**
- 総行数: **1,923** 行
- 800 行超ファイル数: **0**
- doc 未記載の公開要素数: **0**

| レイヤー     | ファイル                             | 行数 | 要約                                                                                               |
| :----------- | :----------------------------------- | ---: | :------------------------------------------------------------------------------------------------- |
| `scripts`    | `scripts/buildSubApps.ts`            |  379 | サブアプリ（Machirun Navigator Web / PWA 版）を最新安定版リリースからビルドし `dist/navigator/`    |
| `src`        | `src/app.d.ts`                       |    5 | Svelte / Vite / toolkit-dev のグローバル型参照宣言                                                 |
| `src/core`   | `src/core/portalIcons.ts`            |   23 | Machirun ポータルおよびインストーラ一覧向けの追加ベクターアイコン辞書                              |
| `src/core`   | `src/core/portalMeta.ts`             |  302 | ポータル共通の公開アプリ定義・ルーティング解決・OGP 生成・URL/HTML 安全ユーティリティ              |
| `src/core`   | `src/core/releaseApi.ts`             |  573 | GitHub Releases API からの配布情報取得・アセット分類・更新履歴安全パース処理                       |
| `src/core`   | `src/core/types.ts`                  |  191 | ポータル全体・ルーティング・ロゴ・配布リリース取得の共通ドメイン型定義                             |
| `src`        | `src/main.ts`                        |   23 | テーマ・ルーター初期化と Svelte ルートアプリの `<body>` 直下マウントを行う起動エントリー           |
| `src/states` | `src/states/downloadState.svelte.ts` |  150 | アプリ別ダウンロード画面のリリース取得・安定版／プレリリース切替を管理する Rune ストア             |
| `src/states` | `src/states/routerState.svelte.ts`   |  112 | History API ベースのクライアントサイド画面遷移とドキュメントタイトル同期を担う Rune ストア         |
| `src/states` | `src/states/themeState.svelte.ts`    |   70 | ダーク／ライトテーマ状態管理とブランドカラー適用を行う Rune ストア                                 |
| `root`       | `vite.config.ts`                     |   95 | Vite ビルド設定およびアプリメタ・README 注入・ダウンロード静的 HTML 生成・`aquarim` プラグイン構成 |

## 2. モジュール依存関係図

ローカル import 解析に基づくモジュール依存グラフです。

```mermaid
flowchart LR
  n_scripts_buildSubApps_ts["scripts/buildSubApps.ts"]
  n_src_app_d_ts["src/app.d.ts"]
  n_src_core_portalIcons_ts["src/core/portalIcons.ts"]
  n_src_core_portalMeta_ts["src/core/portalMeta.ts"]
  n_src_core_releaseApi_ts["src/core/releaseApi.ts"]
  n_src_core_types_ts["src/core/types.ts"]
  n_src_main_ts["src/main.ts"]
  n_src_states_downloadState_svelte_ts["src/states/downloadState.svelte.ts"]
  n_src_states_routerState_svelte_ts["src/states/routerState.svelte.ts"]
  n_src_states_themeState_svelte_ts["src/states/themeState.svelte.ts"]
  n_vite_config_ts["vite.config.ts"]
  n_src_core_portalMeta_ts --> n_src_core_types_ts
  n_src_core_releaseApi_ts --> n_src_core_types_ts
  n_src_main_ts --> n_src_core_portalIcons_ts
  n_src_main_ts --> n_src_states_routerState_svelte_ts
  n_src_main_ts --> n_src_states_themeState_svelte_ts
  n_src_states_downloadState_svelte_ts --> n_src_core_releaseApi_ts
  n_src_states_downloadState_svelte_ts --> n_src_core_types_ts
  n_src_states_routerState_svelte_ts --> n_src_core_portalMeta_ts
  n_src_states_routerState_svelte_ts --> n_src_core_types_ts
  n_src_states_themeState_svelte_ts --> n_src_core_types_ts
  n_vite_config_ts --> n_src_core_portalMeta_ts
```

## 3. 公開型・Discriminated Union・Rust 型カタログ

| 種別                  | 型名                      | ファイル                  | 説明                                                           |
| :-------------------- | :------------------------ | :------------------------ | :------------------------------------------------------------- |
| `interface`           | `SubAppValidationResult`  | `scripts/buildSubApps.ts` | サブアプリ検証結果                                             |
| `interface`           | `ReleaseCacheStorageLike` | `src/core/releaseApi.ts`  | キャッシュ永続化ストレージの最小互換インターフェース           |
| `interface`           | `FetchAppReleasesOptions` | `src/core/releaseApi.ts`  | `fetchAppReleases` の通信・キャッシュ制御オプション            |
| `type`                | `ThemeMode`               | `src/core/types.ts`       | ポータル全体のカラーモード                                     |
| `type`                | `PortalAppId`             | `src/core/types.ts`       | 公開アプリの識別子（URL `/download/<id>/` およびロゴ名と対応） |
| `type`                | `PortalLinkKind`          | `src/core/types.ts`       | ポータルカード／ダウンロード画面で扱うリンク遷移種別           |
| `interface`           | `PortalAppLink`           | `src/core/types.ts`       | ポータルカード内のアクションリンク定義                         |
| `interface`           | `BrandWordmarkSpec`       | `src/core/types.ts`       | `public/Machirun_<App>.svg` のマスク描画・トリミング仕様       |
| `interface`           | `PortalAppDownloadMeta`   | `src/core/types.ts`       | ダウンロードページに表示するアプリ固有情報                     |
| `interface`           | `PortalAppEntry`          | `src/core/types.ts`       | 公開アプリラインナップの 1 アプリ分の定義                      |
| `discriminated-union` | `PortalRoute`             | `src/core/types.ts`       | History API ルーターで解決される画面種別                       |
| `type`                | `ReleaseChannel`          | `src/core/types.ts`       | リリースチャンネル（安定版またはプレリリースを含む最新版）     |
| `type`                | `InstallerPlatformKind`   | `src/core/types.ts`       | インストーラ配布アセットのプラットフォーム種別                 |
| `interface`           | `InstallerPlatformSpec`   | `src/core/types.ts`       | インストーラプラットフォーム別の表示仕様                       |
| `interface`           | `ReleaseAssetEntry`       | `src/core/types.ts`       | GitHub Release に添付された配布インストーラ 1 件               |
| `discriminated-union` | `ReleaseNoteBlock`        | `src/core/types.ts`       | 更新履歴 Markdown から安全に構造化したテキストブロック         |
| `interface`           | `ReleaseSummary`          | `src/core/types.ts`       | 1 リリース分の整形済み情報                                     |
| `type`                | `ReleaseFetchState`       | `src/core/types.ts`       | リリース取得状態（Discriminated Union）                        |

## 4. 公開関数・Tauri コマンド仕様一覧

| 種別       | シグネチャ                                                                                                                                                          | ファイル                  | 説明                                                                                                           |
| :--------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------ | :------------------------ | :------------------------------------------------------------------------------------------------------------- |
| `function` | `export function assertSafeReleaseTag(ref: string): string`                                                                                                         | `scripts/buildSubApps.ts` | リリースタグ／ブランチ名が安全な文字列かを検証する。                                                           |
| `function` | `export function hasInlineScript(html: string): boolean`                                                                                                            | `scripts/buildSubApps.ts` | HTML 内に実行可能なインライン `<script>`（`src` 属性なし）が含まれているかを判定する。                         |
| `function` | `export function validateSubAppBundle( bundleDir: string, ): SubAppValidationResult`                                                                                | `scripts/buildSubApps.ts` | `dist/navigator/` のビルド成果物が公開要件および CSP 整合を満たしているかを検証する。                          |
| `function` | `export function validatePortalHtmlBundle( distDir: string, ): SubAppValidationResult`                                                                              | `scripts/buildSubApps.ts` | ポータル本体のビルド後 HTML（`dist/index.html` および `dist/download/<app>/index.html`）に                     |
| `function` | `export function selectLatestStableReleaseTag(payload: unknown): string \| null`                                                                                    | `scripts/buildSubApps.ts` | GitHub Releases 一覧ペイロードから非ドラフト・非プレリリースの最大 SemVer タグを選定する。                     |
| `function` | `export function registerPortalIcons(): void`                                                                                                                       | `src/core/portalIcons.ts` | Machirun ポータル固有の追加ベクターアイコンを `aquarim` へ登録する                                             |
| `function` | `export function getPortalApp(id: PortalAppId): PortalAppEntry`                                                                                                     | `src/core/portalMeta.ts`  | アプリ ID を安全に取得する（UI 内部など確定済み ID 向け）。                                                    |
| `function` | `export function resolveRouteFromPathname(pathname: string): PortalRoute`                                                                                           | `src/core/portalMeta.ts`  | URL パス名からポータル内ルートを解決する。                                                                     |
| `function` | `export function formatPageTitle( route: PortalRoute, appTitle: string = "Machirun", ): string`                                                                     | `src/core/portalMeta.ts`  | ルートに応じた `<title>` 文字列を生成する。                                                                    |
| `function` | `export function isSafeHttpsUrl(url: string): boolean`                                                                                                              | `src/core/portalMeta.ts`  | 文字列が完全修飾 HTTPS URL かを検証する。                                                                      |
| `function` | `export function escapeHtmlAttr(value: string): string`                                                                                                             | `src/core/portalMeta.ts`  | HTML 属性値およびテキスト埋め込み向けに特殊文字をエスケープする。                                              |
| `function` | `export function applyDownloadMetaToHtml( baseHtml: string, app: PortalAppEntry, options: { readonly origin?: string; readonly siteName?: string } = {}, ): string` | `src/core/portalMeta.ts`  | ベース HTML 内の `<title>`・description・OGP メタタグを指定アプリ向けに置換する。                              |
| `function` | `export function classifyInstallerPlatform( fileName: string, ): InstallerPlatformKind`                                                                             | `src/core/releaseApi.ts`  | アセットファイル名からインストーラのプラットフォーム種別を判定する。                                           |
| `function` | `export function isSafeGitHubReleaseUrl(url: string, repoSlug: string): boolean`                                                                                    | `src/core/releaseApi.ts`  | ダウンロード URL が対象リポジトリの安全な GitHub HTTPS URL かを検証する。                                      |
| `function` | `export function formatFileSize(bytes: number): string`                                                                                                             | `src/core/releaseApi.ts`  | バイト数を読みやすい単位表記（B / KB / MB / GB）へ変換する。                                                   |
| `function` | `export function formatReleaseDate(isoString: string): string`                                                                                                      | `src/core/releaseApi.ts`  | ISO 8601 日時文字列を日本語の日付表記（`YYYY年M月D日`）へ変換する。                                            |
| `function` | `export function parseReleaseNotes(rawBody: string): ReleaseNoteBlock[]`                                                                                            | `src/core/releaseApi.ts`  | リリースノート Markdown 本文を `{@html}` 不使用で描画できる安全なブロック配列へ変換する。                      |
| `function` | `export function normalizeGithubReleases( payload: unknown, repoSlug: string, ): ReleaseSummary[]`                                                                  | `src/core/releaseApi.ts`  | GitHub API の生リリース配列を検証・整形し、ドラフト除外・SemVer 降順ソート済みの一覧へ変換する。               |
| `function` | `export async function fetchAppReleases( app: PortalAppEntry, options: FetchAppReleasesOptions = {}, ): Promise<ReleaseSummary[]>`                                  | `src/core/releaseApi.ts`  | 指定アプリの公開リリース一覧を GitHub API から取得する（TTL キャッシュ・ETag 304・Stale フォールバック対応）。 |

## 5. 品質メトリクス

### 800 行超ファイル警告

- なし（全モジュールが 800 行以下です）

### doc 未記載の公開要素

- なし（全公開要素に doc コメントが記載されています）

<!-- manual:start -->
<!-- ここにリポジトリ固有の設計メモや運用図を追記できます（再生成時に保持されます） -->
<!-- manual:end -->
