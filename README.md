# Machirun (まちるん)

![Machirun 町林市 Web ポータル構成図](./README/img/overview.svg)

**Machirun（まちるん）** は、VRChat ワールド「町林市 - ドライブ＆フライト」向けの総合 Web ポータル（[machirun.ank.red](https://machirun.ank.red)）です。
町林市での移動・運転・現地調査を支える 3 つの公開アプリの案内と、将来のリアルタイム運行位置案内（バスロケ）に向けた情報発信を行っています。

## 公開アプリラインナップ

### Machirun Navigator（Web / PWA / デスクトップ）

町林市の路線・停留所・施設をすぐ確認・経路案内できる地図アプリです。

- **Web 版マップ**: [https://machirun-navigator.ank.red/](https://machirun-navigator.ank.red/)
- **デスクトップ版ダウンロード**: [https://machirun-navigator.ank.red/download/](https://machirun-navigator.ank.red/download/)
- **ソースコード**: [Ank-red/machirun-navigator](https://github.com/Ank-red/machirun-navigator)

### Machirun Driver（Windows / Linux）

OptDia / OuDiaSecond 対応ダイヤ取込・車内 LCD 同期・音声案内・VR オーバーレイを備えた運転手向け車載器アプリです。

- **公式サイト・ダウンロード**: [https://machirun-driver.ank.red/](https://machirun-driver.ank.red/)
- **ソースコード・リリース一覧**: [Ank-red/machirun-driver](https://github.com/Ank-red/machirun-driver)

路線プリセット形式（`.mchrn`）の仕様も公式サイトで案内しています。

### Machirun Explorer（Windows / Linux）

現地調査写真の整理・汎用公文書 PDF 報告書生成・Discord テキスト出力・地図確認を備えた調査アプリです。

- **公式サイト・ダウンロード**: [https://machirun-explorer.ank.red/](https://machirun-explorer.ank.red/)
- **ソースコード・リリース一覧**: [Ank-red/machirun-explorer](https://github.com/Ank-red/machirun-explorer)

## 町林市バス リアルタイム運行位置案内（準備中）

将来、本サイト（[machirun.ank.red](https://machirun.ank.red)）にて **Machirun Driver** と連携した乗客向けバスロケーションシステムを公開予定です。バスの現在位置や運行状況をブラウザから確認できるよう整備を進めています。

## 旧 URL の転送について

- **旧配布ページ（`/download/`）**: 運転手向けデスクトップアプリ `Machirun Driver` の公式サイト（`https://machirun-driver.ank.red/`）へ自動的に転送されます。
- **旧「町林市マップ」（`/map/`・`/city-map/`）**: トップページ（`/`）へ自動的に転送されます。地図・経路案内は [Machirun Navigator](https://machirun-navigator.ank.red/) をご利用ください。

## 開発者向けドキュメント

開発環境の構築・コマンド一覧・Cloudflare Pages デプロイ・検証ゲート・リリース運用については、以下のドキュメントを参照してください：

- [開発ガイド (DEVELOPMENT.md)](./README/DEVELOPMENT.md)
- [固有コーディング規約 (CODING_STANDARDS.md)](./README/CODING_STANDARDS.md)
- [更新履歴 (CHANGELOG.md)](./README/CHANGELOG.md)
- [エージェント運用規約 (AGENTS.md)](./AGENTS.md)

## ライセンス

本プロジェクトは [GNU General Public License v3.0 (`GPL-3.0-only`)](./LICENSE) の下で公開されています。

Copyleft 🄯 ANKRED All Rights Reversed.
