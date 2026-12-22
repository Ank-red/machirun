# Machirun 固有コーディング規約

本プロジェクト（VRChat ワールド「町林市 - ドライブ＆フライト」向け総合ポータル Web アプリ：`Machirun Navigator` / `Machirun Driver` / `Machirun Explorer` の案内および将来のバス運行位置案内）に固有のディレクトリ構成と設計ルールを定めます。

## 適用する共通規約

共通の運用ルール（行動規範・コミットログ・SemVer・スクリプト統一・JSDoc・ライセンス）および Svelte 5 / TypeScript / BeerCSS の基本原則は、以下を参照してください：

- 行動・運用ルール: `../ankred-handler-one/COMMON_AGENTS.md`（ローカル並列配置時のみ参照）
- 全プロジェクト共通規約: `../ankred-handler-one/standards/common.md`（ローカル並列配置時のみ参照）
- Svelte 5 / TypeScript / BeerCSS 規約: `../ankred-handler-one/standards/stack-svelte-ts.md`（ローカル並列配置時のみ参照）

---

## 1. ディレクトリ構成と責務（Machirun 固有）

- `src/core/`: ドメイン型定義（`types.ts`）および Svelte 非依存の純粋なサービス処理・URL／データ検証ユーティリティ。
- `src/states/`: Svelte 5 Runes を用いた画面状態・イベントハンドラを担う `.svelte.ts` ファイル群。
- `src/components/`: 複数画面で再利用される汎用 UI パーツ（`BarHeader.svelte`, `BarFooter.svelte` 等）。
- `index.html`（リポジトリ直下）: `/` 乗客向け運行位置案内・使い方ガイドの HTML エントリー。
- `src/main.ts`・`src/App.svelte`: アプリケーションの起動エントリーおよびルートシェル。
- `scripts/`: Vite ビルド補助プラグイン（`viteReadmeAssets.ts`：内蔵 README の画像配信・同梱および相対リンク解決）。
- `tests/`: Bun 内蔵テスト（`bun test`）による単体テスト。
- `public/`: 静的アセットおよび Cloudflare Pages のセキュリティヘッダ設定（`_headers`）・旧 URL 転送設定（`_redirects`）。
- `README/`: 開発者向けガイド（`DEVELOPMENT.md`）・固有コーディング規約（`CODING_STANDARDS.md`）・更新履歴（`CHANGELOG.md`）・構成図アセット（`img/`）。

## 2. プロジェクト固有ルール

- **公開マップと外部通信の不変条件**:
  - 公開マップへ未許諾の生測量データを配置しない。
  - ルートログのオンライン共有機能は一切設けない（Machirun 系で外部通信を行うのは `Machirun Driver` → `Machirun` バスロケ連携のみ）。
- **各公開アプリ（Navigator / Driver / Explorer）の配布責務の分離**:
  - 地図アプリ・運転手向け車載器・現地調査アプリの本実装および配布は、それぞれのリポジトリ・公式サイト（`https://machirun-navigator.ank.red/`・`https://machirun-driver.ank.red/`・`https://machirun-explorer.ank.red/`）へ分離する。本リポジトリは 3 アプリの案内・リンク誘導と将来のバスロケ公開に専念し、旧 `/download/` は `public/_redirects` で `Machirun Driver` 公式サイトへ恒久転送する。
- **画面構成とスタイル**:
  - HTML エントリーはリポジトリ直下の `index.html` の 1 つとし、ページを増やす場合は `vite.config.ts` の `build.rollupOptions.input` へ登録する。
  - 見た目は BeerCSS v5 の標準クラス（`responsive` / `border` / `round` / `row` / `max` / `m l` など）を優先し、独自 CSS は `src/app.css` の最小限（フッター下端固定・README 表示調整）に留める。
- **旧ページの扱い**:
  - 廃止済みの町林市マップ（`/map/`・`/city-map/`）はトップへ、旧配布ページ（`/download/`）は `Machirun Driver` 公式サイトへ `public/_redirects` で恒久転送する。
- **Bun ランタイム固定と検証ゲート**:
  - Vite / `svelte-check` は `bun --bun` 経由で実行する。変更時は `bun run check`・`bun test`・`bun run build`、および UI 変更時の `chrome-devtools` MCP 実測（PC 1280px / モバイル 390px・テーマ切替・コンソールエラーゼロ）を必須ゲートとする。
- **Cloudflare Pages 出力と CSP セキュリティヘッダ**:
  - `wrangler.toml`（`pages_build_output_dir = "./dist"`）および `.github/workflows/ci.yml` の公開対象ディレクトリは `dist/` とし、`public/_headers` で CSP を含むセキュリティヘッダを維持する。
- **エンドユーザー向けドキュメント分離**:
  - ルート `README.md` は町林市訪問者・バス乗客向けの機能紹介・利用ガイドに専念し、開発手順・ビルド・デプロイ・リリース運用は [`DEVELOPMENT.md`](./DEVELOPMENT.md) に分離する。
- **バージョン管理・リリース**:
  - SemVer（`machirun-driver` と同期した `1.4.0` 系列）を採用し、`@ankred/toolkit-dev`（`ank-release` / `ank-changelog` / `ank-release-notes` / `ank-dev ci-release`）および単一の `.github/workflows/ci.yml` で管理する。
- **ライセンス**:
  - GNU General Public License v3.0 (`GPL-3.0-only`) を適用し、リポジトリ直下の [`LICENSE`](../LICENSE) および `package.json` / `README.md` の記載（`Copyleft 🄯 ANKRED All Rights Reversed.` 含む）を維持する。
