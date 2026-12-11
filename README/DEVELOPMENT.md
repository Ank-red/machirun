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

# CI 用チェック（書き込みなし）
bun run check:ci

# Svelte 単体チェック (bun --bun svelte-check)
bun run check:svelte

# ユニットテスト実行
bun test

# 自社タグ依存追従 ＋ パッケージ更新 (@ankred/toolkit-dev)
bun run update

# AI コンテキスト用 Markdown 出力 (context_machirun.md)
bun run context

# 更新履歴 README/CHANGELOG.md 生成
bun run changelog

# PR 同梱プレリリースバージョン更新（push なし）
bun run release:pre -- --no-push
```

---

## 3. Cloudflare Pages デプロイ構成

- **Direct Upload 方式**: Cloudflare 側の Git 自動ビルドは使用せず、GitHub Actions（`.github/workflows/deploy.yml`）から検証ゲート通過後に `wrangler pages deploy` で公開します。
- **配備先の切り分け**:
  - `prime` への push: Preview 環境（`--branch=preview`）へ配備します。
  - 安定版タグ（`vX.Y.Z`）の push: 本番環境（`--branch=prime`、`machirun.ank.red`）へ配備します。`-pre` 付きのプレリリースタグは本番へ配備しません。
  - 手動実行（`workflow_dispatch`）: `preview` / `production` を選んで配備できます。
- **`wrangler.toml`**: 出力ディレクトリとして `pages_build_output_dir = "./dist"` を定義します。
- **同時実行制御**: `.github/workflows/deploy.yml` に `concurrency`（`deploy-machirun-${{ github.ref }}`, `cancel-in-progress: false`）を設定し、連続マージ時のデプロイ競合を防止します。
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

1. **静的チェック**: `bun run check:ci`（`check:svelte` ＋ `bun check --no-script` ＋ `bun fmt --check`）
2. **ユニットテスト**: `bun test`（`tests/` 配下のポータル定数・セキュリティヘッダ・転送設定等を検証）
3. **本番ビルド**: `bun run build`（`dist/` 生成確認）
4. **ブラウザ実測（UI 変更時必須）**:
   - `bun run dev` または `bun run preview` でサーバーを起動する。
   - `chrome-devtools` MCP を用いて PC（1280px）およびモバイル（390px）双方の表示崩れ・横溢れ・テーマ切替（ライト／ダーク）・ナビゲーション遷移・コンソールエラーゼロを実測確認する。
   - 検証後は起動したサーバープロセスを必ず終了する。

---

## 6. PR 運用・自動プレリリース手順

### 1 変更 1 ブランチ 1 PR

- `prime` ブランチへの直接コミット／直接 push は禁止です。
- 目的別の作業ブランチ（`feat/*`, `fix/*`, `sec/*`, `docs/*`）を切り、必要に応じて `.worktrees/<branch>`（`.gitignore` 対象）で物理分離して開発します。
- PR 作成および `prime` への push 時に `.github/workflows/ci.yml`（`permissions: contents: read`）が自動実行され、`bun install --frozen-lockfile` → `bun run check:ci` → `bun test` → `bun run build` を検証します。

### 自動プレリリース（`.github/workflows/release.yml`）

1. 作業ブランチ上で `bun run release:pre -- --no-push` を実行し、`package.json` のバージョン（`X.Y.Z-pre.N`）と `README/CHANGELOG.md` の更新コミットを PR に同梱します。
2. PR が `prime` ブランチへマージされると、`.github/workflows/release.yml` が `package.json` の `*-pre.*` バージョンと未作成タグを自動検知します。
3. 検証ゲート通過後、ワークフローが注釈付きタグ `v<version>` を自動作成・push し、`ank-release-notes` で生成したリリースノート付きで GitHub Pre-release を自動公開します。
4. 手動実行（`workflow_dispatch`）時は `prerelease` 入力（`auto` / `true` / `false`、既定 `auto`）により、誤ってプレリリースを安定版へ昇格させる事故を防止しています。

---

## 7. 関連ドキュメント

- [エンドユーザー向け README](../README.md)
- [固有コーディング規約](./CODING_STANDARDS.md)
- [更新履歴](./CHANGELOG.md)
- [エージェント運用規約](../AGENTS.md)
- 共通規約（ローカル並列配置時のみ参照）: `../ankred-handler-one/COMMON_AGENTS.md` / `../ankred-handler-one/standards/common.md` / `../ankred-handler-one/standards/stack-svelte-ts.md`
