# Machirun 固有コーディング規約

本プロジェクト（乗客向け運行位置案内・町林市マップ・`Machirun Driver` 公式ページ誘導ポータル Web アプリ）に固有のディレクトリ構成と設計ルールを定めます。

## 適用する共通規約

共通の運用ルール（行動規範・コミットログ・SemVer・スクリプト統一・JSDoc・ライセンス）および Svelte 5 / TypeScript / BeerCSS の基本原則は、以下を参照してください：

- 行動・運用ルール: `../ankred-handler-one/COMMON_AGENTS.md`（ローカル並列配置時のみ参照）
- 全プロジェクト共通規約: `../ankred-handler-one/standards/common.md`（ローカル並列配置時のみ参照）
- Svelte 5 / TypeScript / BeerCSS 規約: `../ankred-handler-one/standards/stack-svelte-ts.md`（ローカル並列配置時のみ参照）

---

## 1. ディレクトリ構成と責務（Machirun 固有）

- `src/core/`: ドメイン型定義（`types.ts`）および Svelte 非依存の純粋なサービス処理・URL／データ検証ユーティリティ。
- `src/states/`: Svelte 5 Runes を用いた画面状態・イベントハンドラを担う `.svelte.ts` ファイル群。
- `src/components/`: 複数ページで再利用される汎用 UI パーツ（共通ヘッダー等）。
- `src/views/`: 画面（ビュー）単位の Svelte コンポーネント（マップビュー・使い方ガイド等）。
- `src/pages/`: マルチページ（MPA）の各エントリーポイントおよびルートコンポーネント。
  - `src/pages/index.html`: `/` 乗客向け運行位置案内・使い方ガイド
  - `src/pages/download/index.html`: `/download/` `Machirun Driver` 公式ページ誘導・`.mchrn` 仕様書
- `tests/`: Bun 内蔵テスト（`bun test`）による単体テスト。
- `public/`: 静的アセットおよび Cloudflare Pages セキュリティヘッダ設定（`_headers`）。
  - `public/map/`: QGIS2Web で出力された町林市マップ静的アセット。
- `README/`: 開発者向けガイド（`DEVELOPMENT.md`）・固有コーディング規約（`CODING_STANDARDS.md`）・更新履歴（`CHANGELOG.md`）・構成図アセット（`img/`）。

## 2. プロジェクト固有ルール

- **公開マップと外部通信の不変条件**:
  - 公開マップへ未許諾の生測量データを配置しない。
  - ルートログのオンライン共有機能は一切設けない（Machirun 系で外部通信を行うのは `Machirun Driver` → `Machirun` バスロケ連携のみ）。
- **`Machirun Driver` 配布責務の分離**:
  - 運転手向けデスクトップアプリの公式ダウンロードページおよびインストーラ配布は `machirun-driver` リポジトリ（`https://ank-red.github.io/machirun-driver/`）へ移管済みとする。本リポジトリは公式ページへのリンク誘導と `.mchrn` 仕様書の案内に専念する。
- **MPA エントリー管理**:
  - 新規ページを追加する場合は `src/pages/<route>/index.html` に配置し、`vite.config.ts` の `build.rollupOptions.input` へ登録する。
- **GIS 静的マップの非破壊運用**:
  - `public/map/` 配下の GIS ファイルは手作業で書き換えず、表示調整は `vite.config.ts` の `machirunMapPlugin()` で行う。また `bunfig.toml` の `[fmt] ignorePatterns` で `public/map/**` を除外し続ける。
- **Bun ランタイム固定と検証ゲート**:
  - Vite / `svelte-check` は `bun --bun` 経由で実行する。変更時は `bun run check:ci`・`bun test`・`bun run build`、および UI 変更時の `chrome-devtools` MCP 実測（PC 1280px / モバイル 390px・テーマ切替・コンソールエラーゼロ）を必須ゲートとする。
- **Cloudflare Pages 出力と CSP セキュリティヘッダ**:
  - `wrangler.toml`（`pages_build_output_dir = "./dist"`）および `.github/workflows/deploy.yml` の公開対象ディレクトリは `dist/` とし、`public/_headers` で CSP を含むセキュリティヘッダを維持する。
- **エンドユーザー向けドキュメント分離**:
  - ルート `README.md` は町林市訪問者・バス乗客向けの機能紹介・利用ガイドに専念し、開発手順・ビルド・デプロイ・リリース運用は [`DEVELOPMENT.md`](./DEVELOPMENT.md) に分離する。
- **バージョン管理・リリース**:
  - SemVer（`machirun-driver` と同期した `1.3.2` 系列）を採用し、`@ankred/toolkit-dev`（`ank-release` / `ank-changelog` / `ank-release-notes` / `ank-update`）および `.github/workflows/release.yml` で管理する。
- **ライセンス**:
  - GNU General Public License v3.0 (`GPL-3.0-only`) を適用し、リポジトリ直下の [`LICENSE`](../LICENSE) および `package.json` / `README.md` の記載（`Copyleft 🄯 ANKRED All Rights Reversed.` 含む）を維持する。
