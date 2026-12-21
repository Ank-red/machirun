# ARCHITECTURE — machirun

> 本ドキュメントは `ank-architecture` により自動生成されます。手動追記は `<!-- manual:start -->` 〜 `<!-- manual:end -->` 内に記載してください。

## 1. 戦区サマリー & レイヤー別モジュール一覧

- 解析対象モジュール数: **6**
- 総行数: **310** 行
- 800 行超ファイル数: **0**
- doc 未記載の公開要素数: **0**

| レイヤー     | ファイル                          | 行数 | 要約                                                                               |
| :----------- | :-------------------------------- | ---: | :--------------------------------------------------------------------------------- |
| `src`        | `src/app.d.ts`                    |    7 | Svelte / Vite / BeerCSS / toolkit-dev のグローバル型参照宣言                       |
| `src/core`   | `src/core/portalMeta.ts`          |  142 | ポータル共通の公開アプリ定義・外部リンク・ライセンス定数および HTML エスケープ関数 |
| `src/core`   | `src/core/types.ts`               |    3 | ポータル全体のカラーモード                                                         |
| `src`        | `src/main.ts`                     |   17 | テーマ初期化と Svelte ルートアプリのマウントを行う起動エントリー                   |
| `src/states` | `src/states/themeState.svelte.ts` |   87 | ダーク／ライトテーマ状態管理とブランドカラー適用を行う Rune ストア                 |
| `root`       | `vite.config.ts`                  |   54 | Vite ビルド設定およびアプリメタ・README 注入プラグイン構成                         |

## 2. モジュール依存関係図

ローカル import 解析に基づくモジュール依存グラフです。

```mermaid
flowchart LR
  n_src_app_d_ts["src/app.d.ts"]
  n_src_core_portalMeta_ts["src/core/portalMeta.ts"]
  n_src_core_types_ts["src/core/types.ts"]
  n_src_main_ts["src/main.ts"]
  n_src_states_themeState_svelte_ts["src/states/themeState.svelte.ts"]
  n_vite_config_ts["vite.config.ts"]
  n_src_main_ts --> n_src_states_themeState_svelte_ts
  n_src_states_themeState_svelte_ts --> n_src_core_types_ts
  n_vite_config_ts --> n_src_core_portalMeta_ts
```

## 3. 公開型・Discriminated Union・Rust 型カタログ

| 種別        | 型名             | ファイル                 | 説明                                      |
| :---------- | :--------------- | :----------------------- | :---------------------------------------- |
| `interface` | `PortalAppLink`  | `src/core/portalMeta.ts` | ポータルカード内の外部リンク情報          |
| `interface` | `PortalAppEntry` | `src/core/portalMeta.ts` | 公開アプリラインナップの 1 アプリ分の定義 |
| `type`      | `ThemeMode`      | `src/core/types.ts`      | ポータル全体のカラーモード                |

## 4. 公開関数・Tauri コマンド仕様一覧

| 種別       | シグネチャ                                              | ファイル                 | 説明                                                              |
| :--------- | :------------------------------------------------------ | :----------------------- | :---------------------------------------------------------------- |
| `function` | `export function escapeHtmlAttr(value: string): string` | `src/core/portalMeta.ts` | HTML 属性値およびテキスト埋め込み向けに特殊文字をエスケープする。 |

## 5. 品質メトリクス

### 800 行超ファイル警告

- なし（全モジュールが 800 行以下です）

### doc 未記載の公開要素

- なし（全公開要素に doc コメントが記載されています）

<!-- manual:start -->
<!-- ここにリポジトリ固有の設計メモや運用図を追記できます（再生成時に保持されます） -->
<!-- manual:end -->
