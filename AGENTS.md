# AGENTS.md — Machirun

## 1. 共通規約の参照（作業開始前に必読）

本リポジトリでは、ワークスペース先頭の共通フォルダ `ankred-handler-one`（並列パス `../ankred-handler-one/`）の以下ルールを適用する。
※個別ルールと競合する場合は、本ファイルおよび本リポジトリ内の仕様書を優先する。

- 行動・運用ルール: [`../ankred-handler-one/COMMON_AGENTS.md`](../ankred-handler-one/COMMON_AGENTS.md)
- 共通コーディング規約: [`../ankred-handler-one/standards/common.md`](../ankred-handler-one/standards/common.md)
- 適用スタック規約:
  - [`../ankred-handler-one/standards/stack-svelte-ts.md`](../ankred-handler-one/standards/stack-svelte-ts.md)

※単体リポジトリのみを開いており `../ankred-handler-one/` が存在しない場合は、本ファイルと [`README/CODING_STANDARDS.md`](./README/CODING_STANDARDS.md) に従って作業すること。

## 2. プロジェクト概要・固有ドキュメント

**Machirun** は、VRChat ワールド「町林市 - ドライブ＆フライト」向けの乗客用 Web ポータル（運行位置案内・町林市マップ・`Machirun Driver` 配布／`.mchrn` 仕様書ポータル、Bun + Vite + Svelte 5 + Cloudflare Pages）。

- 概要・開発コマンド: [`README.md`](./README.md)
- 固有コーディング規約: [`README/CODING_STANDARDS.md`](./README/CODING_STANDARDS.md)
- 更新履歴: [`README/CHANGELOG.md`](./README/CHANGELOG.md)（`machirun-driver` と同期した `1.3.2` 系列）
- ライセンス: [GNU General Public License v3.0 (`GPL-3.0-only`)](./LICENSE)
- エコシステム横断調査（アーカイブ）: [`docs/ecosystem-audit.md`](./docs/ecosystem-audit.md)（※最新の横断監査・規約管理は `../ankred-handler-one/` へ移管済み）

## 3. リポジトリ固有の境界制約

- **運転手向け機能との分離**: バス運転手向け車載器・停留所エディタ・放送配信機能は別リポジトリ `machirun-driver` へ分離済みのため、本リポジトリへ持ち込まない。
- **`public/map/` の保護**: QGIS2Web 出力の静的マップ資産（`public/map/`）は直接編集しない。表示調整は `vite.config.ts` のプラグイン注入で行い、フォーマット対象からも `bunfig.toml` で除外を維持する。
- **自動デプロイへの配慮**: `prime` ブランチへの push で Cloudflare Pages へ自動公開されるため、未検証の変更を push しない。

## 4. 検証ゲート（完了報告前に必須実行）

コードを変更したら、完了報告前に以下がエラー・警告ゼロで通過することを確認する：

- 型・Svelte・フォーマットチェック: `bun run check`（CI 同等検証: `bun run check:ci`）
- 本番ビルド確認: `bun run build`
