# Machirun（まちるん）

![Machirun 町林市総合 Web ポータル構成図](./README/img/overview.svg)

**Machirun（まちるん）** は、VRChat ワールド「町林市 - ドライブ＆フライト」向けの総合 Web ポータル（[https://machirun.ank.red/](https://machirun.ank.red/)）です。
移動・運転・現地調査それぞれの目的に合わせた 3 つの公開アプリの案内、デスクトップ版の公式ダウンロードページ、およびブラウザですぐ使える `Machirun Navigator` Web / PWA 版を単一ドメインに集約しています。

## 公開アプリラインナップ

### Machirun Navigator（Web / PWA / デスクトップ）

町林市の路線・停留所・施設を確認し、経路案内できる地図アプリです。将来のバスリアルタイム運行位置案内機能も `Machirun Navigator` 側へ統合予定です。

- **Web / PWA 版マップ**: [https://machirun.ank.red/navigator/](https://machirun.ank.red/navigator/)
- **デスクトップ版ダウンロード**: [https://machirun.ank.red/download/navigator/](https://machirun.ank.red/download/navigator/)
- **ソースコード**: [Ank-red/machirun-navigator](https://github.com/Ank-red/machirun-navigator)

### Machirun Driver（Windows / Linux）

ダイヤ取込・車内 LCD 同期・音声案内・VR オーバーレイを備えた運転手向け車載器アプリです。

- **ダウンロードページ**: [https://machirun.ank.red/download/driver/](https://machirun.ank.red/download/driver/)
- **ソースコード**: [Ank-red/machirun-driver](https://github.com/Ank-red/machirun-driver)

### Machirun Explorer（Windows / Linux）

現地調査写真の整理・汎用公文書 PDF 報告書生成・Discord テキスト出力・地図確認を備えた調査アプリです。

- **ダウンロードページ**: [https://machirun.ank.red/download/explorer/](https://machirun.ank.red/download/explorer/)
- **ソースコード**: [Ank-red/machirun-explorer](https://github.com/Ank-red/machirun-explorer)

## 開発者向けドキュメント

開発環境の構築・サブアプリ統合ビルド・Cloudflare Pages 配備・検証ゲート・リリース運用については、以下のドキュメントを参照してください。

- [開発ガイド (DEVELOPMENT.md)](./README/DEVELOPMENT.md)
- [固有コーディング規約 (CODING_STANDARDS.md)](./README/CODING_STANDARDS.md)
- [構成仕様書 (ARCHITECTURE.md)](./README/ARCHITECTURE.md)
- [更新履歴 (CHANGELOG.md)](./README/CHANGELOG.md)
- [エージェント運用規約 (AGENTS.md)](./AGENTS.md)

## ライセンス

本プロジェクトは [GNU General Public License v3.0 (`GPL-3.0-only`)](./LICENSE) の下で公開されています。

Copyleft 🄯 ANKRED All Rights Reversed.
