# AGENTS.md — Machirun

## 1. 共通規約の参照（作業開始前に必読）

本リポジトリでは、ワークスペース先頭の共通フォルダ `ankred-handler-one`（並列パス `../ankred-handler-one/`）の以下ルールを適用する。
※個別ルールと競合する場合は、本ファイルおよび本リポジトリ内の仕様書を優先する。

- 行動・運用ルール: `../ankred-handler-one/COMMON_AGENTS.md`（ローカル並列配置時のみ参照）
- 共通コーディング規約: `../ankred-handler-one/standards/common.md`（ローカル並列配置時のみ参照）
- 適用スタック規約:
  - `../ankred-handler-one/standards/stack-svelte-ts.md`（ローカル並列配置時のみ参照）

※複数リポジトリにまたがる仕様変更・共通化が必要な場合はユーザーへ報告すること。単体リポジトリのみを開いており `../ankred-handler-one/` が存在しない場合は、本ファイルと [`README/CODING_STANDARDS.md`](./README/CODING_STANDARDS.md) に従って作業すること。

## 2. プロジェクト概要・進行教義・固有ドキュメント

**Machirun** は、VRChat ワールド「町林市 - ドライブ＆フライト」向けの乗客用 Web ポータル（運行位置案内・運転手向け `Machirun Driver` 公式サイト誘導・アプリ内蔵使い方ガイド、Bun + Vite + Svelte 5 + Cloudflare Pages）。

- エンドユーザー向け概要・使い方: [`README.md`](./README.md)
- 開発手順・ビルド・デプロイ・リリース運用: [`README/DEVELOPMENT.md`](./README/DEVELOPMENT.md)
- 固有コーディング規約: [`README/CODING_STANDARDS.md`](./README/CODING_STANDARDS.md)
- 更新履歴: [`README/CHANGELOG.md`](./README/CHANGELOG.md)（`machirun-driver` と同期した `1.4.0` 系列）
- ライセンス: [GNU General Public License v3.0 (`GPL-3.0-only`)](./LICENSE)

### ブランチ・Worktree・PR 運用原則

- **1 変更 1 ブランチ 1 PR**: `prime` ブランチへの直接コミット／直接 push を禁止し、目的別の作業ブランチ（`add/*`, `change/*`, `fix/*`, `remove/*`, `dev/*`）から `gh pr create --base prime` で Pull Request を提出する（最終承認・マージはユーザーが実施）。
- **平易な日本語コミット規約**:
  - 接頭辞は `Add:`（追加）/ `Change:`（変更）/ `Fix:`（修正）/ `Remove:`（削除）/ `Dev:` の 5 種のみとし、使う人から見た変化で選ぶ。
  - `Add:` / `Change:` / `Fix:` / `Remove:` の 1 行目には関数名・ファイル名・技術専門用語を書かず、使う人から見た変化を平易な日本語で記述する。
  - 裏方実装・CI・規約整備・依存更新・バージョン更新など、使う人から見た挙動が変わらない変更はすべて `Dev:` とする。
- **単一リポジトリ内の並列展開（`.worktrees/`）**: 同一リポジトリ内で複数タスクを並列実装する場合は、`.worktrees/<branch>`（`.gitignore` 対象）で物理ディレクトリを分離し、ファイル境界契約を守って競合を防止する。
- **PR 同梱プレリリース**: プレリリース更新時は作業ブランチ上で `bun run release:pre -- --no-push` によりバージョン更新コミットを PR に同梱し、`prime` マージ後に `.github/workflows/release.yml` で自動タグ作成・GitHub Pre-release 公開まで完走させる。

## 3. リポジトリ固有の境界制約・不変条件

以下の 2 大不変条件および境界制約を例外なく厳守する。

1. **【不変条件 1】公開マップへの未許諾生測量データの配置禁止**:
   - 全公開アセット（`public/` 配下）へ未許諾の生測量データを配置してはならない。
2. **【不変条件 2】ルートログのオンライン共有機能の完全禁止**:
   - ルートログのオンライン共有機能を一切設けてはならない（Machirun 系エコシステム全体で外部通信を行うのは `Machirun Driver` → `Machirun` バスロケ連携のみ）。

- **運転手向け機能および配布責務の分離**:
  - バス運転手向け車載器・停留所エディタ・放送配信機能は別リポジトリ `machirun-driver` へ分離済みのため、本リポジトリへ持ち込まない。
  - `Machirun Driver` 公式ダウンロードページの配布責務は `machirun-driver` リポジトリ（`https://machirun-driver.ank.red/`）へ移管済みであり、本リポジトリは公式サイトへの安全なリンク誘導のみを担当する。旧 `/download/` は `public/_redirects` で公式サイトへ恒久転送する。
- **Bun ランタイム固定（`bun --bun`）**:
  - Node.js 同居環境での設定読込エラーを防ぐため、フロントエンドの Vite / `svelte-check` 実行には `bun --bun` を維持する。
- **セキュリティヘッダと自動デプロイへの配慮**:
  - `public/_headers` の CSP 等セキュリティヘッダ（`connect-src 'self'` による外部通信遮断方針）を不用意に緩和しない。
  - `prime` ブランチへのマージで `.github/workflows/deploy.yml` により Cloudflare Pages の Preview 環境へ、安定版タグ（`vX.Y.Z`）で本番環境へ自動配備されるため、全検証ゲート未通過の変更を統合しない。

## 4. 検証ゲート（完了報告前に必須実行）

コードを変更したら、完了報告前に以下がエラー・警告ゼロで通過することを確認する：

- 型・Svelte・フォーマットチェック: `bun run check`（CI 同等検証: `bun run check:ci`）
- ユニットテスト: `bun test`
- 本番ビルド確認: `bun run build`
- UI 実測検収（UI 変更時必須）: 開発／プレビューサーバーを起動し、`chrome-devtools` MCP で実描画・レイアウト崩れ（PC 1280px / モバイル 390px）・テーマ切替・コンソールエラーゼロを実測確認する（確認後は起動したサーバープロセスを必ず終了する）。
