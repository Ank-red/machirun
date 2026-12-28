# AGENTS.md — Machirun

## 1. 共通規約の参照

- `../ankred-handler-one/README/agents.md`（ローカル並列配置時のみ参照）
- `../ankred-handler-one/README/common.md`（ローカル並列配置時のみ参照）
- `../ankred-handler-one/README/web-svelte.md`（ローカル並列配置時のみ参照）

---

## 2. プロジェクト概要とディレクトリ構成

**Machirun** は、VRChat ワールド「町林市 - ドライブ＆フライト」向けの総合 Web ポータルです（`https://machirun.ank.red/`、Bun + Vite + Svelte 5 + BeerCSS + Cloudflare Pages、ライセンス: `GPL-3.0-only`）。

- `/` : 公開 3 アプリ（`Navigator` / `Driver` / `Explorer`）の案内ポータル・内蔵使い方ガイド
- `/download/<app>/` : GitHub Releases API から最新安定版／プレリリース・OS 別インストーラ・更新履歴を表示する統合ダウンロードページ（ビルド時にアプリ別 OGP HTML を静的生成）
- `/navigator/` : `Ank-red/machirun-navigator` 最新安定版リリースの Web / PWA ビルドを同梱配信（`scripts/buildSubApps.ts`）
- `src/core/`: 共通ドメイン型（`types.ts`）、公開アプリ単一定義・ルート解決・OGP 生成（`portalMeta.ts`）、GitHub Releases API 取得・安全パース（`releaseApi.ts`）
- `src/states/`: Svelte 5 Runes 状態ストア（`themeState.svelte.ts`, `routerState.svelte.ts`, `downloadState.svelte.ts`）
- `src/components/`: 共通シェル部品（`BarHeader.svelte`, `BarFooter.svelte`, `BrandWordmark.svelte`）
- `src/views/`: 画面本体（`Portal.svelte`, `Download.svelte`）

---

## 3. リポジトリ固有の境界制約・セキュリティ不変条件

1. **未許諾生測量データ・ローカル地図の公開禁止**: `public/` および `dist/navigator/` へ `layers/` や `local-map/` を絶対に混入させない。
2. **ルートログのオンライン共有機能の禁止**: ルートログのオンライン共有機能を一切設けない。
3. **単一情報源と安全な外部データ描画**:
   - 公開アプリ定義は `src/core/portalMeta.ts` の `MACHIRUN_PORTAL_APPS` で一元管理する。
   - GitHub Releases API 由来のダウンロード URL は対象リポジトリの `https://github.com/` URL のみ許可し、リリースノート本文は `{@html}` を使わず構造化ブロックで安全に描画する。
4. **単一 DOM マウント・CSP 維持**: `index.html` に `div#app` を置かず `document.body` 直下へマウントし、`public/_headers` の単一統合 CSP（`script-src 'self'`, `font-src 'self' data:`, `connect-src 'self' https://api.github.com https://maps.machirun.ank.red` 等）を緩和しない。

---

## 4. 検証ゲート

- 整形・設定／CSS 自動ソート: `bun run fmt`
- 静的解析・型・フォーマット検査: `bun run check`
- 単体テスト: `bun test`
- 統合ビルド確認: `bun run build`（`dist/navigator/` の必須ファイル・インラインスクリプト不在・`local-map` 非混入検証含む）
- UI 変更時は `chrome-devtools` MCP で PC（`1280×800`）・モバイル（`390×844`）・テーマ切替・コンソールエラー 0 件を実測確認すること。
