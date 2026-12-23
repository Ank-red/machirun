# AGENTS.md — Machirun

## 1. 共通規約の参照（作業開始前に必読）

本リポジトリでは、ワークスペース先頭の共通フォルダ `ankred-handler-one`（並列パス `../ankred-handler-one/`）の以下ルールを適用する。
※個別ルールと競合する場合は、本ファイルおよび本リポジトリ内の仕様書を優先する。

- 行動・運用ルール: `../ankred-handler-one/COMMON_AGENTS.md`（ローカル並列配置時のみ参照）
- 共通コーディング規約: `../ankred-handler-one/standards/common.md`（ローカル並列配置時のみ参照）
- 適用スタック規約:
  - `../ankred-handler-one/standards/stack-svelte-ts.md`（ローカル並列配置時のみ参照）

※単体リポジトリのみを開いており `../ankred-handler-one/` が存在しない場合は、本ファイルと [`README/CODING_STANDARDS.md`](./README/CODING_STANDARDS.md) に従って作業すること。

## 2. プロジェクト概要・開発運用

**Machirun** は、VRChat ワールド「町林市 - ドライブ＆フライト」向けの総合 Web ポータル（`https://machirun.ank.red/`、Bun + Vite + Svelte 5 + BeerCSS + Cloudflare Pages）であり、以下を単一ドメインに集約する。

- `/` : 公開 3 アプリ（`Navigator` / `Driver` / `Explorer`）の案内ポータル・内蔵使い方ガイド
- `/download/<app>/` : GitHub Releases API から最新安定版／プレリリース・OS 別インストーラ・更新履歴を取得して表示する統合ダウンロードページ（ビルド時にアプリ別 OGP HTML を静的生成）
- `/navigator/` : `Ank-red/machirun-navigator` 最新安定版リリースの Web / PWA ビルドを同梱配信

主要ドキュメント：

- エンドユーザー向け概要: [`README.md`](./README.md)
- 開発手順・ビルド・デプロイ・リリース運用: [`README/DEVELOPMENT.md`](./README/DEVELOPMENT.md)
- 固有コーディング規約: [`README/CODING_STANDARDS.md`](./README/CODING_STANDARDS.md)
- 構成仕様書: [`README/ARCHITECTURE.md`](./README/ARCHITECTURE.md)
- 更新履歴: [`README/CHANGELOG.md`](./README/CHANGELOG.md)
- ライセンス: [GNU General Public License v3.0 (`GPL-3.0-only`)](./LICENSE)

### ブランチ・PR・コミット運用

- **`develop` 統合運用（`prime` 直 push 禁止）**: `prime` ブランチへの直接コミット／直接 push を禁止する。開発・修正は `develop` ブランチへ集約し、全検証ゲート通過後に `develop` → `prime` の Pull Request を発行する（Web ポータルのため `prime` 前進保守のみとし、LTS ブランチは設けない）。
- **平易な日本語コミット規約**: 接頭辞は `Add:` / `Change:` / `Fix:` / `Remove:` / `Dev:` の 5 種のみとし、前 4 種の 1 行目には関数名・ファイル名・技術専門用語を書かず、使う人から見た変化を平易な日本語で記述する。

## 3. リポジトリ固有の境界制約・不変条件

1. **未許諾生測量データ・ローカル地図の公開禁止**: `public/` および `dist/navigator/` へ `layers/` や `local-map/` を絶対に混入させてはならない。
2. **ルートログのオンライン共有機能の禁止**: ルートログのオンライン共有機能を一切設けてはならない。
3. **単一情報源の維持**: 公開アプリ定義は `src/core/portalMeta.ts` の `MACHIRUN_PORTAL_APPS` で一元管理する。
4. **Bun ランタイム固定（`bun --bun`）**: フロントエンドの Vite / `svelte-check` 実行には `bun --bun` を維持する。
5. **セキュリティヘッダ維持**: `public/_headers` の単一統合 CSP（`script-src 'self'`, `font-src 'self' data:`, `connect-src 'self' https://api.github.com https://maps.machirun.ank.red`, `worker-src 'self'`, `manifest-src 'self'` 等）を不用意に緩和しない。

## 4. 検証ゲート

変更時は完了前に以下がエラー・警告ゼロで通過することを確認する：

- 型・Svelte・フォーマットチェック: `bun run check`
- ユニットテスト: `bun test`
- 統合ビルド確認: `bun run build`（`dist/navigator/` の必須ファイルおよび `local-map` 非混入検証含む）
- UI 変更時: 開発／プレビューサーバーを起動し、`chrome-devtools` MCP で PC 幅（`1280×800`）・モバイル幅（`390×844`）・ライト／ダークテーマ・コンソールエラー 0 件を実測確認する（確認後はサーバープロセスを停止する）。
