# Machirun 固有コーディング規約

本プロジェクト（乗客向け運行位置案内・マップ・ダウンロードポータル Web アプリ）に固有のディレクトリ構成と設計ルールを定めます。

## 適用する共通規約

共通の運用ルール（行動規範・コミットログ・SemVer・スクリプト統一・JSDoc・ライセンス）および Svelte 5 / TypeScript / BeerCSS の基本原則は、以下を参照してください：

- 行動・運用ルール: [`../ankred-handler-one/COMMON_AGENTS.md`](../../ankred-handler-one/COMMON_AGENTS.md)
- 全プロジェクト共通規約: [`../ankred-handler-one/standards/common.md`](../../ankred-handler-one/standards/common.md)
- Svelte 5 / TypeScript / BeerCSS 規約: [`../ankred-handler-one/standards/stack-svelte-ts.md`](../../ankred-handler-one/standards/stack-svelte-ts.md)

---

## 1. ディレクトリ構成と責務（Machirun 固有）

- `src/core/`: ドメイン型定義（`types.ts`）および Svelte 非依存の純粋なサービス処理。
- `src/states/`: Svelte 5 Runes を用いた画面状態・イベントハンドラ・データ取得を担う `.svelte.ts` ファイル群。
- `src/components/`: 複数ページで再利用される汎用 UI パーツ（共通ヘッダー等）。
- `src/views/`: 画面（ビュー）単位の Svelte コンポーネント（マップビュー等）。
- `src/pages/`: マルチページ（MPA）の各エントリーポイントおよびルートコンポーネント。
  - `src/pages/index.html`: `/` 乗客向け運行位置案内
  - `src/pages/download/index.html`: `/download/` Machirun Driver 配布・`.mchrn` 仕様書
- `public/map/`: QGIS2Web で出力された町林市マップ静的アセット。
- `docs/`: 2026-12-05 時点のエコシステム横断調査アーカイブ（最新の横断管理は `../ankred-handler-one/` へ移管済み）。

## 2. プロジェクト固有ルール

- **MPA エントリー管理**: 新規ページを追加する場合は `src/pages/<route>/index.html` に配置し、`vite.config.ts` の `build.rollupOptions.input` へ登録する。
- **GIS 静的マップの非破壊運用**: `public/map/` 配下の GIS ファイルは手作業で書き換えず、フルスクリーン表示用 CSS の注入などは `vite.config.ts` の `machirunMapPlugin()` で行う。また `bunfig.toml` の `[fmt] ignorePatterns` で `public/map/**` を除外し続ける。
- **Cloudflare Pages 出力**: `wrangler.toml` および `.github/workflows/deploy.yml` の公開対象ディレクトリは `dist/` とする。
- **バージョン管理・リリース**: SemVer（`machirun-driver` と同期した `1.3.2` 系列）を採用し、`@ankred/toolkit-dev`（`ank-release` / `ank-changelog` / `ank-update`）および `.github/workflows/release.yml` で管理する。
- **ライセンス**: GNU General Public License v3.0 (`GPL-3.0-only`) を適用し、リポジトリ直下の [`LICENSE`](../LICENSE) および `package.json` / `README.md` の記載を維持する。
