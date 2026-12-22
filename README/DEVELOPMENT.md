# Machirun — 開発・運用ガイド

本ドキュメントでは、**Machirun** 総合 Web ポータルのローカル開発手順、サブアプリ統合ビルド、検証ゲート、Cloudflare Pages 配備、セキュリティヘッダ運用、および PR・リリース手順をまとめます。

---

## 1. 開発環境の前提

- **Bun**: パッケージ管理・スクリプト実行・型チェック・フォーマット・ユニットテストに使用します。
- **Git**: 統合ビルド時に `Ank-red/machirun-navigator` の最新安定版リリースタグを OS 一時ディレクトリへ shallow clone するために使用します。
- **Wrangler**: Cloudflare Pages へのデプロイおよびローカル Pages 動作検証に使用します（`devDependencies` に同梱）。
- **シェル環境（Windows）**: `pwsh`（PowerShell 7+）を前提とします。

---

## 2. 開発コマンド一覧（`bun --bun` 運用）

```bash
# 依存パッケージのインストール
bun install

# 開発サーバー起動 (bun --bun vite)
bun run dev

# 統合本番ビルド（ポータル本体 + /download/<app>/ 静的 HTML + /navigator/ PWA）
bun run build

# 本番ビルド成果物のローカルプレビュー (bun --bun vite preview)
bun run preview

# 型・Svelte・フォーマットチェック（自動整形含む）
bun run check

# Svelte 単体チェック (bun --bun svelte-check)
bun run check:svelte

# ユニットテスト実行
bun test

# 構成仕様書 README/ARCHITECTURE.md 再生成
bunx @ankred/toolkit-dev architecture

# 更新履歴 README/CHANGELOG.md 生成
bun run changelog

# バージョン更新・リリース処理（司令／人間が実施、実体は ank-release）
bun run release
```

---

## 3. 単一ドメイン統合構成とサブアプリビルド

| パス               | 配信内容                                                                           |
| :----------------- | :--------------------------------------------------------------------------------- |
| `/`                | 総合ポータルトップ（`dist/index.html`）                                            |
| `/download/<app>/` | アプリ別ダウンロード画面（静的 OGP HTML＋GitHub Releases API 動的取得・SPA 遷移）  |
| `/navigator/`      | `Machirun Navigator` Web / PWA 版（最新安定版リリースを `dist/navigator/` に同梱） |

- `scripts/buildSubApps.ts` は既定で GitHub API から `Ank-red/machirun-navigator` の最新安定版リリースタグを取得し、OS 一時ディレクトリへ shallow clone → `bun install --frozen-lockfile` → `VITE_BASE_PATH="/navigator/" bun run build` → `dist/navigator/` 配備を実行します。
- `MACHIRUN_NAVIGATOR_REF` 環境変数で対象タグ／参照を明示指定できます。
- ビルド完了時に `index.html`・`manifest.webmanifest`・`sw.js` の存在、`local-map` 非混入、`index.html` 内のインラインスクリプト非混入、`manifest.webmanifest` の `start_url` / `scope` 一致を自動検証します。
- 新規アプリを公開する際は `src/core/portalMeta.ts` の `MACHIRUN_PORTAL_APPS`（および `src/core/types.ts` の `PortalAppId`）へ 1 要素追加するだけで、ポータルカード・フッター・`/download/<app>/` 画面・静的 OGP HTML が自動展開されます。

---

## 4. Cloudflare Pages デプロイ構成・ヘッダ・ルーティング

- **Direct Upload 方式**: Cloudflare 側の Git 自動ビルドは接続せず、`.github/workflows/ci.yml` の検証・リリース通過後に `wrangler pages deploy ./dist --project-name=machirun` で配備します。
- **`wrangler.toml`**: 出力ディレクトリとして `pages_build_output_dir = "./dist"` を定義します。
- **`public/_redirects`**:
  - `/navigator/* /navigator/index.html 200`
  - `/download/* /index.html 200`
  - 静的ファイル（`dist/download/<app>/index.html` や `/navigator/assets/*` 等）が実在するパスは Cloudflare Pages が静的ファイルを優先して返します。
- **`public/_headers`**: 全ルート `/*` に単一の厳格な Content-Security-Policy（`script-src 'self'`, `font-src 'self' data:`, `connect-src 'self' https://api.github.com https://maps.machirun.ank.red`, `worker-src 'self'`, `manifest-src 'self'`, `object-src 'none'`, `base-uri 'self'` 等）を適用します。
- **必要な GitHub Secrets**: `CLOUDFLARE_API_TOKEN`、`CLOUDFLARE_ACCOUNT_ID`。

---

## 5. 検証ゲート

変更完了・PR 作成前に以下すべてがエラー・警告ゼロで通過することを確認します。

1. `bun run check`（`check:svelte` ＋ `bun check --no-script` ＋ `bun fmt`）
2. `bun test`（ポータル定数・DOM 構造／ネスト／見出し階層・CSP・`_redirects`・`releaseApi`・`buildSubApps` 検証）
3. `bun run build`（`dist/` 配下の必須ファイルおよび `local-map` 非混入確認）

---

## 6. 関連ドキュメント

- [エンドユーザー向け README](../README.md)
- [構成仕様書](./ARCHITECTURE.md)
- [固有コーディング規約](./CODING_STANDARDS.md)
- [更新履歴](./CHANGELOG.md)
- [エージェント運用規約](../AGENTS.md)
