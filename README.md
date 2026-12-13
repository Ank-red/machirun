# Machirun (まちるん)

![Machirun 町林市 Web ポータル構成図](./README/img/overview.svg)

**Machirun（まちるん）** は、VRChat ワールド「町林市 - ドライブ＆フライト」を訪れる方向けの Web ポータル（[machirun.ank.red](https://machirun.ank.red)）です。
路線バスの運行案内と、運転手向けデスクトップアプリ `Machirun Driver` 公式サイトへの案内を提供しています。

## 主な機能

- **運行位置案内（`/`）**: 町林市バスの乗客向けトップページです。リアルタイム運行位置案内機能の公開に向けて整備を進めており、運転手向けアプリの公式サイトへ素早く移動できます。
- **Machirun Driver 公式サイトへの転送（`/download/`）**: 旧配布ページの URL は、運転手向けデスクトップアプリ `Machirun Driver` の公式サイトへ自動的に転送されます。

> 以前提供していた「町林市マップ」（`/map/`・`/city-map/`）は廃止しました。旧アドレスへアクセスすると運行位置案内のトップページ（`/`）へ自動的に転送されます。

## バス運転手の方へ（Machirun Driver）

バスの車載器システム・停留所エディタ・車内 LCD 同期・放送配信機能を備えた運転手向けデスクトップアプリ **Machirun Driver** は、専用リポジトリで開発・配布しています。

- **Machirun Driver 公式ダウンロードページ**: [https://machirun-driver.ank.red/](https://machirun-driver.ank.red/)
- **ソースコード・リリース一覧**: [Ank-red/machirun-driver](https://github.com/Ank-red/machirun-driver)

路線プリセット形式（`.mchrn`）の仕様も公式サイトで案内しています。

## 開発者向けドキュメント

開発環境の構築・コマンド一覧・Cloudflare Pages デプロイ・検証ゲート・リリース運用については、以下のドキュメントを参照してください：

- [開発ガイド (DEVELOPMENT.md)](./README/DEVELOPMENT.md)
- [固有コーディング規約 (CODING_STANDARDS.md)](./README/CODING_STANDARDS.md)
- [更新履歴 (CHANGELOG.md)](./README/CHANGELOG.md)
- [エージェント運用規約 (AGENTS.md)](./AGENTS.md)

## ライセンス

本プロジェクトは [GNU General Public License v3.0 (`GPL-3.0-only`)](./LICENSE) の下で公開されています。

Copyleft 🄯 ANKRED All Rights Reversed.
