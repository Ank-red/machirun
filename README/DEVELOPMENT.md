# Machirun — 開発・運用ガイド

本ドキュメントでは、**Machirun** Web ポータルのローカル開発手順、ビルド・検証ゲート、Cloudflare Pages デプロイ、セキュリティヘッダ運用、および PR・自動プレリリース手順をまとめます。

---

## 1. 開発環境の前提

- **Bun**: パッケージ管理・スクリプト実行・型チェック・フォーマット・ユニットテストに使用します。
- **Wrangler**: Cloudflare Pages へのデプロイおよびローカル Pages 動作検証に使用します（`devDependencies` に同梱）。
- **シェル環境（Windows）**: `pwsh`（PowerShell 7+）を前提とします。

---

## 2. 開発コマンド一覧（`bun --bun` 運用）

Node.js が同居する CI 環境（GitHub Actions 等）でも一貫して Bun ランタイム上で Vite / `svelte-check` を動作させるため、フロントエンド実行スクリプトは `bun --bun` 経由で実行します。

```bash
# 依存パッケージのインストール
bun install

# 開発サーバー起動 (bun --bun vite)
bun run dev

# 本番ビルド (bun --bun vite build → 出力先: dist/)
bun run build

# 本番ビルド成果物のローカルプレビュー (bun --bun vite preview)
bun run preview

# 型・Svelte・フォーマットチェック（自動整形含む）
bun run check

# Svelte 単体チェック (bun --bun svelte-check)
bun run check:svelte

# ユニットテスト実行
bun test

# 更新履歴 README/CHANGELOG.md 生成
bun run changelog

# バージョン更新・リリース処理（司令／人間が実施、実体は ank-release）
bun run release
```

---

## 3. Cloudflare Pages デプロイ構成

- **Direct Upload 方式**: Cloudflare 側の Git 自動ビルドは使用せず、単一の GitHub Actions ワークフロー（`.github/workflows/ci.yml`）の検証・リリース通過後に `wrangler pages deploy` で公開します。
- **配備先の切り分け**:
  - `prime` への push・プレリリースタグ: Preview 環境（`--branch=preview`）へ配備します。
  - 安定版タグ（`vX.Y.Z`）の push: 本番環境（`--branch=prime`、`machirun.ank.red`）へ配備します。`-pre` 付きのプレリリースタグは本番へ配備しません。
  - 手動実行（`workflow_dispatch`）: `prerelease`（`auto` / `true` / `false`）および `deploy_target`（`auto` / `preview` / `production`）を指定して配備できます。
- **`wrangler.toml`**: 出力ディレクトリとして `pages_build_output_dir = "./dist"` を定義します。
- **同時実行制御**: `.github/workflows/ci.yml` に `concurrency`（`ci-release-deploy-${{ github.ref }}`, `cancel-in-progress: ${{ github.event_name == 'pull_request' }}`）を設定し、連続マージ時のデプロイ競合を防止します。
- **必要な GitHub Secrets**:
  - `CLOUDFLARE_API_TOKEN`
  - `CLOUDFLARE_ACCOUNT_ID`
- **ローカル Pages 検証**: ビルド後に `bunx wrangler pages dev dist` を起動すると、`public/_headers` を含めた Cloudflare Pages 相当のレスポンス挙動を確認できます。

---

## 4. セキュリティヘッダ（CSP / `public/_headers`）

Cloudflare Pages 配信時のセキュリティヘッダは `public/_headers` で一元管理します。

- 全ルート共通の Content-Security-Policy（CSP）、クリックジャッキング対策、Referrer-Policy、`X-Content-Type-Options: nosniff` 等を適用します。
- 旧 URL（`/download/`・`/city-map/`・`/map/`）の転送先は `public/_redirects` で管理します。
- 公開マップには未許諾の生測量データを配置せず、またルートログのオンライン共有機能は一切設けません（Machirun 系で外部通信を行うのは `Machirun Driver` → `Machirun` バスロケ連携のみ）。

---

## 5. 検証ゲート（テスト ＆ `chrome-devtools` 実測）

PR 作成・変更完了前に、以下すべてがエラー・警告ゼロで通過することを確認します：

1. **静的チェック**: `bun run check`（`check:svelte` ＋ `bun check --no-script` ＋ `bun fmt`）
2. **ユニットテスト**: `bun test`（`tests/` 配下のポータル定数・セキュリティヘッダ・転送設定等を検証）
3. **本番ビルド**: `bun run build`（`dist/` 生成確認）
4. **ブラウザ実測（UI 変更時必須）**:
   - `bun run dev` または `bun run preview` でサーバーを起動する。
   - `chrome-devtools` MCP を用いて PC（1280px）およびモバイル（390px）双方の表示崩れ・横溢れ・テーマ切替（ライト／ダーク）・ナビゲーション遷移・コンソールエラーゼロを実測確認する。
   - 検証後は起動したサーバープロセスを必ず終了する。

---

## 6. PR 運用・CI／リリース手順

### `develop` → `prime` 統合運用

- `prime` ブランチへの直接コミット／直接 push は禁止です。
- 日常の開発・修正は `develop` ブランチ（作業ブランチからのローカルマージ含む）へ集約し、必要に応じて `.worktrees/<branch>`（`.gitignore` 対象）で物理分離して開発します。
- 全検証ゲート通過後に `origin/develop` へ push し、司令の指示で `develop` → `prime` の Pull Request を発行します（最終承認・マージは司令が実施）。
- PR 作成および `prime` への push・タグ push 時に単一の `.github/workflows/ci.yml` が自動実行され、`verify` ジョブ（`bun install --frozen-lockfile` → `bun run check` → `bun test` → `bun run build`）を検証します。

### リリース・自動配備（`.github/workflows/ci.yml`）

1. バージョンバンプ・リリース処理は司令（人間）が `"release": "ank-release"`（`bun run release`）で実施します。
2. `prime` へのマージ・`v*` タグ push 時は、`verify` 通過後に `release` ジョブが `bunx @ankred/toolkit-dev ci-release --prerelease "$INPUT_PRERELEASE" --deploy-target "$INPUT_DEPLOY_TARGET"` を実行し、必要に応じて注釈付きタグ作成・GitHub Release 公開を行います。
3. 続けて `deploy` ジョブが `deploy_target` に応じて Cloudflare Pages（`preview` / `production`）へ自動配備します。
4. 手動実行（`workflow_dispatch`）時は `prerelease` 入力（`auto` / `true` / `false`、既定 `auto`）および `deploy_target` 入力（`auto` / `preview` / `production`、既定 `auto`）により、誤ってプレリリースを安定版へ昇格させる事故を防止しています。

---

## 7. 関連ドキュメント

- [エンドユーザー向け README](../README.md)
- [構成仕様書](./ARCHITECTURE.md)
- [固有コーディング規約](./CODING_STANDARDS.md)
- [更新履歴](./CHANGELOG.md)
- [エージェント運用規約](../AGENTS.md)
- 共通規約（ローカル並列配置時のみ参照）: `../ankred-handler-one/COMMON_AGENTS.md` / `../ankred-handler-one/standards/common.md` / `../ankred-handler-one/standards/stack-svelte-ts.md`
