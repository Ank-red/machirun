# Machirun 固有コーディング規約

本プロジェクト（VRChat ワールド「町林市 - ドライブ＆フライト」向け総合 Web ポータル：`https://machirun.ank.red/`）に固有のディレクトリ構成と設計ルールを定めます。

## 適用する共通規約

- 行動・運用ルール: `../ankred-handler-one/COMMON_AGENTS.md`（ローカル並列配置時のみ参照）
- 全プロジェクト共通規約: `../ankred-handler-one/standards/common.md`（ローカル並列配置時のみ参照）
- Svelte 5 / TypeScript / BeerCSS 規約: `../ankred-handler-one/standards/stack-svelte-ts.md`（ローカル並列配置時のみ参照）

---

## 1. ディレクトリ構成と責務（Machirun 固有）

- `src/core/`: 共通ドメイン型（`types.ts`）、公開アプリ単一定義・ルート解決・OGP 生成（`portalMeta.ts`）、GitHub Releases API 取得・アセット分類・安全パース（`releaseApi.ts`）。
- `src/states/`: Svelte 5 Runes 状態ストア（`themeState.svelte.ts`、`routerState.svelte.ts`、`downloadState.svelte.ts`）。
- `src/components/`: 共通シェル部品（`BarHeader.svelte`、`BarFooter.svelte`、`BrandWordmark.svelte`）。
- `src/views/`: 画面本体（`Portal.svelte`、`Download.svelte`）。
- `scripts/`: Vite ビルド補助プラグイン（`viteReadmeAssets.ts`）およびサブアプリ統合ビルドスクリプト（`buildSubApps.ts`）。
- `public/`: 静的アセット（新ロゴ SVG 3 種含む）、セキュリティヘッダ（`_headers`）、ルーティング設定（`_redirects`）。
- `tests/`: Bun 内蔵テスト（`portal.test.ts`）。
- `README/`: 開発ガイド（`DEVELOPMENT.md`）、本規約（`CODING_STANDARDS.md`）、構成仕様書（`ARCHITECTURE.md`）、更新履歴（`CHANGELOG.md`）、構成図（`img/`）。

## 2. プロジェクト固有ルール

- **単一情報源によるアプリ展開**: 公開アプリ定義は `src/core/portalMeta.ts` の `MACHIRUN_PORTAL_APPS` に集約し、カード・フッター・ルーター・`/download/<app>/`・静的 OGP HTML がすべて自動生成される構造を維持する。
- **セマンティック HTML と浅い DOM 構造**:
  - `index.html` に `<div id="app"></div>` を置かず、`mount(App, { target: document.body })` により `<body>` 直下へ `<header>`・`<main>`・`<footer>` を配置する。
  - ヘッダーのサイト名に見出し要素を使わず、全画面で `h1 → h2 → h3` の見出し階層を維持する。
  - 不要な多重 `<div>` ラッパーを避け、BeerCSS の `.grid` 直下に `<article>` を配置する。
- **ロゴ SVG のテーマ追従描画**:
  - `public/Machirun_Driver.svg`・`public/Machirun_Navigator.svg`・`public/Machirun_Explorer.svg` を CSS `mask-image` で描画し、ライトテーマでは各ブランド濃色、ダークテーマでは高コントラスト明色へ切り替える。
- **安全な外部データ描画**:
  - GitHub Releases API から取得したダウンロード URL は対象リポジトリの `https://github.com/` URL のみ許可する。
  - リリースノート本文は `{@html}` を使わず、`parseReleaseNotes` の構造化ブロックをテンプレートで安全に描画する。
- **公開境界と外部通信制限**:
  - 未公開ローカル地図データを `public/` および `dist/navigator/` に混入させない。
  - ルートログのオンライン共有機能は一切設けない。
  - `public/_headers` の CSP（`script-src 'self'`、`connect-src 'self' https://api.github.com https://maps.machirun.ank.red` 等）を維持する。
- **ライセンス**: `GPL-3.0-only`（`Copyleft 🄯 ANKRED All Rights Reversed.`）。
