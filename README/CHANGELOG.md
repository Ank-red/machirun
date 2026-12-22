# 更新履歴

## [1.4.1] - 2026-12-22

### 🛠️ 変更・改善

- 構成図と案内表記を3アプリ総合ポータルに合わせて更新 ([`fbe9a33`](https://github.com/Ank-red/machirun/commit/fbe9a33))

### 🐛 修正

- 狭い画面でのボタン表示とガイド画像の比率を改善 ([`2aed3ac`](https://github.com/Ank-red/machirun/commit/2aed3ac))
- 内蔵ガイドの画像表示とドキュメントリンク切れを修正 ([`0da97c8`](https://github.com/Ank-red/machirun/commit/0da97c8))

## [1.4.1-pre.2] - 2026-12-21

### 🛠️ 変更・改善

- 画面の標準フォントを Noto Sans JP に統一 ([`a9b3639`](https://github.com/Ank-red/machirun/commit/a9b3639))
- 町林市向けアプリの総合ポータル画面へ刷新 ([`a650efd`](https://github.com/Ank-red/machirun/commit/a650efd))

### 🐛 修正

- 不要な外部フォントの読み込み通信エラーが発生する不具合を修正 ([`a79bb9e`](https://github.com/Ank-red/machirun/commit/a79bb9e))

## [1.4.1-pre.1] - 2026-12-21

### 🛠️ 変更・改善

- CI/リリース/配備を単一 ci.yml へ統合し release スクリプトを 1 行化 ([`0510885`](https://github.com/Ank-red/machirun/commit/0510885))

## [1.4.0-pre.2] - 2026-12-13

### 🗑️ 削除

- 紹介図と説明から廃止済みの町林市マップを外し、旧アドレスの転送先を案内 ([`0f4b28b`](https://github.com/Ank-red/machirun/commit/0f4b28b))

## [1.4.0-pre.1] - 2026-12-12

### 🛠️ 変更・改善

- 画面を標準の見た目へ整理し、狭い画面でもメニューが横にはみ出さないように改善 ([`5829509`](https://github.com/Ank-red/machirun/commit/5829509))

### 🗑️ 削除

- 町林市マップと旧配布ページを廃止し、旧アドレスはトップと Machirun Driver 公式サイトへ転送 ([`7a2241b`](https://github.com/Ank-red/machirun/commit/7a2241b))

## [1.3.2-pre.6] - 2026-12-08

### ✨ 追加

- Cloudflare Pages 向け厳格 CSP とポータル安全ユーティリティを追加 ([`a5364fa`](https://github.com/Ank-red/machirun/commit/a5364fa))

### 🛠️ 変更・改善

- Driver配布を公式サイトへ移管し共通ヘッダー付きマップ・テーマ切替・内蔵ガイド・A11y対応を刷新 ([`c3d63cd`](https://github.com/Ank-red/machirun/commit/c3d63cd))

### 🗑️ 削除

- 公開リポジトリ上の秘匿横断監査ファイル docs/ecosystem-audit.md を削除 ([`fe8b17a`](https://github.com/Ank-red/machirun/commit/fe8b17a))

## [1.3.2-pre.5] - 2026-12-07

### 🛠️ 変更・改善

- toolkit-devをv1.0.0-pre.6へ追従 ([`a7343b9`](https://github.com/Ank-red/machirun/commit/a7343b9))

## [1.3.2-pre.4] - 2026-12-07

### ✨ 追加

- GNU GPL v3.0 LICENSE ファイルを設置し README.md にライセンス表記を追加 ([`67379ac`](https://github.com/Ank-red/machirun/commit/67379ac))

### 🛠️ 変更・改善

- バージョン体系を Machirun Driver に合わせて 1.3.2 系列へ統一し release.yml を追加 ([`6559ce7`](https://github.com/Ank-red/machirun/commit/6559ce7))

## [1.3.1] - 2026-12-05

### ✨ 追加

- 各ページの HTML ヘッダーにファビコン参照を追加 ([`4c0311b`](https://github.com/Ank-red/machirun/commit/4c0311b))
- 運行位置案内・ダウンロード・マップ向け Web アプリとして machirun を再構築 ([`04b5181`](https://github.com/Ank-red/machirun/commit/04b5181))
