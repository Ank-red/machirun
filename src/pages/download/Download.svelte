<script lang="ts">
  import { onMount } from "svelte";
  import Footer from "../../components/Footer.svelte";
  import Header from "../../components/Header.svelte";
  import {
    ARCHIVE_TREE_SAMPLE,
    DRIVER_RELEASES_URL,
    DRIVER_REPO_URL,
    DRIVER_SITE_URL,
    PORTAL_DOC_TABS,
    PRESET_JSON_SAMPLE,
    downloadState,
  } from "../../states/downloadState.svelte";

  onMount(() => {
    downloadState.syncFromLocation();
  });
</script>

<Header title="Machirun" activePage="download" />

<main class="responsive download-main">
  <div class="portal-tabs" role="tablist" aria-label="案内・ドキュメント切替">
    {#each PORTAL_DOC_TABS as tab, index (tab.id)}
      <button
        type="button"
        role="tab"
        id={`tab-${tab.id}`}
        class="portal-tab"
        class:active={downloadState.activeTab === tab.id}
        aria-selected={downloadState.activeTab === tab.id}
        aria-controls={`panel-${tab.id}`}
        tabindex={downloadState.activeTab === tab.id ? 0 : -1}
        onclick={() => downloadState.selectTab(tab.id)}
        onkeydown={(event) => downloadState.handleTabKeydown(event, index)}
      >
        <i aria-hidden="true">{tab.icon}</i>
        <span>{tab.label}</span>
      </button>
    {/each}
  </div>

  {#if downloadState.activeTab === "driver"}
    <div
      id="panel-driver"
      role="tabpanel"
      aria-labelledby="tab-driver"
      class="tab-panel"
    >
      <article class="border round large-padding center-align handoff-card">
        <div class="handoff-icon-wrap">
          <i class="extra primary-text" aria-hidden="true"
            >directions_bus_filled</i
          >
        </div>
        <h1 class="handoff-title">
          Machirun Driver 公式配布・使い方サイトのご案内
        </h1>
        <p class="lead-text">
          運転手向けデスクトップアプリケーション（車載器システム・停留所エディタ・OBS
          ブラウザソース／RTMP
          配信）の配布および使い方案内は、独立した専用公式サイトへ移管・集約しました。
        </p>

        <div class="handoff-actions">
          <a
            class="button primary large"
            href={DRIVER_SITE_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <i aria-hidden="true">open_in_new</i>
            <span>Machirun Driver 公式サイトを開く</span>
          </a>
        </div>

        <div class="handoff-sub-links">
          <a
            class="button border"
            href={DRIVER_RELEASES_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <i aria-hidden="true">new_releases</i>
            <span>GitHub Releases（全リリース一覧）</span>
          </a>
          <a
            class="button border"
            href={DRIVER_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <i aria-hidden="true">code</i>
            <span>ソースコード (machirun-driver)</span>
          </a>
        </div>

        <div class="handoff-note-box">
          <p class="handoff-note">
            このポータルサイト（Machirun）は乗客向けの運行位置案内・町林市マップ提供に専念しています。ポータルの使い方は
            <button
              type="button"
              class="inline-tab-link"
              onclick={() => downloadState.selectTab("guide")}
            >
              ポータル使い方ガイド
            </button>
            をご覧ください。
          </p>
        </div>
      </article>
    </div>
  {:else if downloadState.activeTab === "guide"}
    <div
      id="panel-guide"
      role="tabpanel"
      aria-labelledby="tab-guide"
      class="tab-panel"
    >
      <article class="border round large-padding guide-card">
        <div class="section-header-row">
          <h1 class="section-heading">
            <i aria-hidden="true">menu_book</i>
            <span>Machirun ポータル使い方ガイド</span>
          </h1>
          <span class="chip fill bold">v{__APP_VERSION__}</span>
        </div>

        {#if __APP_README_TOC__.length > 1}
          <nav class="guide-toc" aria-label="使い方ガイド目次">
            <div class="guide-toc-inner">
              <p class="toc-title">目次</p>
              <ul class="toc-list">
                {#each __APP_README_TOC__ as item (item.id)}
                  <li class={`toc-level-${item.level}`}>
                    <a href={`#${item.id}`}>{item.text}</a>
                  </li>
                {/each}
              </ul>
            </div>
          </nav>
        {/if}

        <div class="readme-content">
          <!-- ビルド時に @ankred/toolkit-dev でサニタイズ済み HTML -->
          {@html __APP_README_HTML__}
        </div>
      </article>
    </div>
  {:else if downloadState.activeTab === "spec"}
    <div
      id="panel-spec"
      role="tabpanel"
      aria-labelledby="tab-spec"
      class="tab-panel"
    >
      <!-- 1. 概要・コンテナ構造 -->
      <article class="border round padding spec-card">
        <div class="section-header-row">
          <h1 class="section-heading">
            Machirun プリセット形式 (.mchrn) 仕様書
          </h1>
          <span class="chip fill bold">Format v1.0</span>
        </div>
        <p class="spec-text">
          <code>.mchrn</code> は、Machirun Driver の路線プリセット・運行ダイヤ・LCD画像・放送音声を単一ファイルで配布・共有するための標準コンテナ形式です。
        </p>

        <h2 class="spec-subheading">
          <i aria-hidden="true">folder_zip</i>
          <span>1. コンテナ構造 (ZIP アーカイブ)</span>
        </h2>
        <p class="spec-text">
          ファイルの実体は標準的な ZIP アーカイブです。テキストデータ（JSON /
          CSV）には Deflate 圧縮（Level
          9）を適用し、既に高圧縮されているメディアファイル（AVIF /
          Opus）は無圧縮（Store / Level
          0）で格納することで、高速な読み込みと省サイズを両立しています。
        </p>
        <pre class="code-block"><code>{ARCHIVE_TREE_SAMPLE}</code></pre>
      </article>

      <!-- 2. メディアアセット仕様 -->
      <article class="border round padding spec-card">
        <h2 class="spec-subheading">
          <i aria-hidden="true">perm_media</i>
          <span>2. メディアアセット仕様</span>
        </h2>
        <div class="table-scroll">
          <table class="border spec-table">
            <thead>
              <tr>
                <th>種別</th>
                <th>格納パス</th>
                <th>フォーマット・コーデック</th>
                <th>仕様詳細</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="bold">画像 (LCD)</td>
                <td><code>image/&lt;hashId&gt;.avif</code></td>
                <td>AVIF (<code>image/avif</code>)</td>
                <td>
                  16:9
                  推奨。アルファチャンネル（透過）維持。エディタ登録時に自動変換（Quality:
                  80）。
                </td>
              </tr>
              <tr>
                <td class="bold">音声 (放送)</td>
                <td><code>audio/&lt;hashId&gt;.opus</code></td>
                <td>Ogg Opus (<code>audio/ogg; codecs=opus</code>)</td>
                <td>
                  モノラルまたはステレオ（1〜2ch）。エディタ登録時に自動変換（VBR
                  Quality: 5）。
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p class="spec-text spec-footnote">
          ※ <code>&lt;hashId&gt;</code> は UUID v4
          からハイフンを除いた先頭16文字のランダム英数字（例:
          <code>a1b2c3d4e5f60001</code>）です。元のファイル名は
          <code>preset.json</code>
          側の <code>originalName</code> フィールドに保持されます。
        </p>
      </article>

      <!-- 3. preset.json スキーマ定義 -->
      <article class="border round padding spec-card">
        <h2 class="spec-subheading">
          <i aria-hidden="true">data_object</i>
          <span>3. preset.json スキーマ定義</span>
        </h2>
        <p class="spec-text">
          文字コードは UTF-8
          です。画像や音声の割り当てには、直前の停留所の設定を引き継ぐ継承機能や、特殊な予約語が利用できます。
        </p>

        <div class="table-scroll">
          <table class="border spec-table">
            <thead>
              <tr>
                <th>キー名</th>
                <th>型</th>
                <th>説明</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td><code>meta.name</code></td>
                <td><code>string</code></td>
                <td>プリセットの表示名（路線名・方向など）。</td>
              </tr>
              <tr>
                <td><code>images</code> / <code>audios</code></td>
                <td><code>Record&lt;hashId, Asset&gt;</code></td>
                <td>
                  ハッシュIDをキーとし、アーカイブ内の <code>fileName</code>
                  と表示用の <code>originalName</code> を紐づける辞書。
                </td>
              </tr>
              <tr>
                <td><code>audioGroups</code></td>
                <td><code>Record&lt;groupNo, Group&gt;</code></td>
                <td>
                  複数の音声ID（<code>audioIds</code
                  >）を順番に連続再生するグループ定義。参照時は
                  <code>"group:&lt;groupNo&gt;"</code> と記述します。
                </td>
              </tr>
              <tr>
                <td><code>layerSlots</code></td>
                <td><code>Record&lt;slotKey, LayerSlot&gt;</code></td>
                <td>
                  ベース画像の上に重ねる透過画像レイヤー枠。<code>items</code>
                  のキーは停留所インデックス文字列（<code>"0"</code
                  >〜）。未指定（空文字）の停留所は、直前の停留所の画像を自動継承します。
                </td>
              </tr>
              <tr>
                <td><code>audioSlots</code></td>
                <td><code>Record&lt;slotKey, AudioSlot&gt;</code></td>
                <td>
                  進行フェーズごとに再生する音声枠。<code
                    >inheritPrevious: true</code
                  >
                  の場合、未指定の停留所は直前の設定を継承し、明示的に無音化する場合は予約語
                  <code>"__NONE__"</code> を設定します。
                </td>
              </tr>
              <tr>
                <td><code>lcdGroups</code></td>
                <td><code>Record&lt;groupNo, LcdGroup&gt;</code></td>
                <td>
                  車内LCDの表示ループ単位。各スライド（<code>slides</code
                  >）にベース画像、表示秒数（<code>durationSec</code
                  >）、重ねるレイヤー順（<code>visibleLayers</code
                  >）を定義します。
                </td>
              </tr>
              <tr>
                <td><code>progressionPhases</code></td>
                <td><code>ProgressionPhase[]</code></td>
                <td>
                  1停留所あたりの基本進行パターン（案内・到着・発車など）。始発（<code
                    >applyAtFirstStop</code
                  >）・途中（<code>applyAtMiddleStops</code>）・終点（<code
                    >applyAtLastStop</code
                  >）ごとの適用有無を制御します。
                </td>
              </tr>
              <tr>
                <td><code>stopLcdOverrides</code></td>
                <td><code>Record&lt;stopIdx, Map&gt;</code></td>
                <td>
                  特定の停留所インデックス・特定のフェーズIDでのみ、切り替えるLCDグループ番号を上書きするマップ。
                </td>
              </tr>
              <tr>
                <td><code>actions</code></td>
                <td><code>ActionStep[]</code></td>
                <td>
                  基本進行パターンとは別に差し込む例外ステップ配列。<code
                    >insertAfterStopIdx</code
                  >（<code>-1</code> で始発前、<code>0</code
                  >〜で該当停留所の全フェーズ完了後）の位置に挿入されます。
                </td>
              </tr>
              <tr>
                <td><code>interrupts</code></td>
                <td><code>InterruptAction[]</code></td>
                <td>
                  降車ボタン（「次止まります」）など、進行ステップとは独立したショートカットキーによる割り込み動作定義。
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <p class="bold spec-text spec-sample-label">preset.json 記述例:</p>
        <pre class="code-block"><code>{PRESET_JSON_SAMPLE}</code></pre>
      </article>

      <!-- 4. timetable.csv 仕様 -->
      <article class="border round padding spec-card">
        <h2 class="spec-subheading">
          <i aria-hidden="true">schedule</i>
          <span>4. timetable.csv (運行ダイヤグラム) 仕様</span>
        </h2>
        <p class="spec-text">
          OptDia 形式互換のカンマ区切り
          CSV（UTF-8）です。1列目に項目名または停留所名、2列目に着発区分（<code
            >着</code
          >
          / <code>発</code>）、3列目以降に各便のデータを記述します。
        </p>
        <ul class="spec-list">
          <li>
            <b>ヘッダーメタ行</b>: <code>列車番号</code>, <code>運転日</code>,
            <code>運用番号</code>, <code>両数</code>,
            <code>種別・愛称</code>, <code>号数</code>, <code>行き先</code> を認識します。
          </li>
          <li>
            <b>マスター停留所抽出</b>: メタ行およびフッター行（<code
              >連続する列車</code
            >,
            <code>備考</code
            >）を除いた1列目の停留所名を上から順に走査し、連続重複を除いたリストを路線のマスター停留所（インデックス
            <code>0</code>〜<code>N</code>）として構築します。
          </li>
          <li>
            <b>運行日判定（列車番号の百の位規則）</b>:
            午前4時未満は前日営業日として扱います。
            <ul>
              <li><b>300 / 400番台</b>: 当日が土休日の場合のみ運行</li>
              <li>
                <b>500 / 600番台</b>: 翌日が土休日の場合のみ運行（休前日便）
              </li>
              <li><b>その他 (100 / 200番台など)</b>: 毎日運行</li>
            </ul>
          </li>
        </ul>
      </article>
    </div>
  {/if}
</main>

<Footer />

<style>
  .download-main {
    display: flex;
    flex: 1 0 auto;
    flex-direction: column;
    gap: 1rem;
    padding: 1.5rem 1rem 2.5rem;
    width: 100%;
  }

  .portal-tabs {
    border-bottom: 1px solid var(--outline-variant);
    display: flex;
    flex-wrap: wrap;
    gap: 0.45rem;
    padding-bottom: 0.65rem;
    width: 100%;
  }

  .portal-tab {
    align-items: center;
    background-color: var(--surface-container-low);
    block-size: auto;
    border: 1px solid var(--outline-variant);
    border-radius: 9999px;
    box-sizing: border-box;
    color: var(--on-surface);
    cursor: pointer;
    display: inline-flex;
    flex: 0 1 auto;
    font-size: 0.875rem;
    font-weight: 600;
    gap: 0.4rem;
    justify-content: center;
    line-height: 1.3;
    min-block-size: 2.5rem;
    min-width: 0;
    padding: 0.45rem 0.95rem;
    text-align: center;
    white-space: normal;
  }

  .portal-tab:hover {
    background-color: var(--surface-container-high);
  }

  .portal-tab.active {
    background-color: var(--primary);
    border-color: var(--primary);
    color: var(--on-primary);
  }

  .tab-panel {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    width: 100%;
  }

  .handoff-card,
  .guide-card,
  .spec-card {
    background-color: var(--surface-container-low);
    border-color: var(--outline-variant);
    margin: 0;
    width: 100%;
  }

  .handoff-icon-wrap {
    margin-bottom: 0.5rem;
  }

  .handoff-title {
    color: var(--on-surface);
    font-size: 1.45rem;
    font-weight: 700;
    line-height: 1.35;
    margin: 0 0 0.75rem;
  }

  .lead-text {
    color: var(--on-surface-variant);
    line-height: 1.75;
    margin: 0 auto 1.35rem;
    max-inline-size: 44rem;
  }

  .handoff-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    margin-bottom: 0.9rem;
  }

  .handoff-actions .button {
    max-width: 100%;
  }

  .handoff-sub-links {
    display: flex;
    flex-wrap: wrap;
    gap: 0.65rem;
    justify-content: center;
    margin-bottom: 1.25rem;
  }

  .handoff-sub-links .button {
    max-width: 100%;
  }

  .handoff-note-box {
    background-color: var(--surface-container);
    border: 1px solid var(--outline-variant);
    border-radius: 0.75rem;
    margin-inline: auto;
    max-inline-size: 44rem;
    padding: 0.85rem 1rem;
  }

  .handoff-note {
    color: var(--on-surface);
    font-size: 0.875rem;
    line-height: 1.65;
    margin: 0;
  }

  .inline-tab-link {
    background: none;
    block-size: auto;
    border: none;
    border-radius: 0.25rem;
    color: var(--primary);
    cursor: pointer;
    display: inline;
    font-size: inherit;
    font-weight: 700;
    padding: 0 0.2rem;
    text-decoration: underline;
    text-underline-offset: 0.18em;
  }

  .section-header-row {
    align-items: center;
    display: flex;
    flex-wrap: wrap;
    gap: 0.6rem;
    justify-content: space-between;
    margin-bottom: 0.75rem;
  }

  .section-heading {
    align-items: center;
    color: var(--on-surface);
    display: inline-flex;
    flex-wrap: wrap;
    font-size: 1.3rem;
    font-weight: 700;
    gap: 0.45rem;
    line-height: 1.35;
    margin: 0;
  }

  .guide-toc {
    background-color: var(--surface-container);
    border: 1px solid var(--outline-variant);
    border-radius: 0.65rem;
    display: block;
    margin-bottom: 1.15rem;
    padding: 0.85rem 1rem;
    white-space: normal;
  }

  .guide-toc-inner {
    width: 100%;
  }

  .toc-title {
    color: var(--on-surface);
    font-size: 0.85rem;
    font-weight: 700;
    margin: 0 0 0.4rem;
  }

  .toc-list {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    list-style: none;
    margin: 0;
    padding: 0;
  }

  .toc-list a {
    color: var(--primary);
    font-size: 0.875rem;
    text-decoration: underline;
    text-underline-offset: 0.18em;
  }

  .toc-level-3 {
    padding-inline-start: 0.9rem;
  }

  .toc-level-4 {
    padding-inline-start: 1.6rem;
  }

  .spec-subheading {
    align-items: center;
    color: var(--on-surface);
    display: flex;
    flex-wrap: wrap;
    font-size: 1.05rem;
    font-weight: 700;
    gap: 0.4rem;
    margin: 0.75rem 0 0.5rem;
  }

  .spec-card > .spec-subheading:first-child {
    margin-top: 0;
  }

  .spec-text {
    color: var(--on-surface);
    font-size: 0.9rem;
    line-height: 1.68;
    margin: 0 0 0.6rem;
  }

  .spec-footnote {
    color: var(--on-surface-variant);
    margin: 0.75rem 0 0;
  }

  .spec-sample-label {
    margin: 1rem 0 0.35rem;
  }

  .code-block {
    background-color: var(--surface-container-highest);
    border: 1px solid var(--outline-variant);
    border-radius: 0.6rem;
    color: var(--on-surface);
    font-size: 0.82rem;
    line-height: 1.5;
    margin: 0.5rem 0 0;
    max-width: 100%;
    overflow-x: auto;
    padding: 0.95rem 1rem;
  }

  .spec-list {
    color: var(--on-surface);
    font-size: 0.9rem;
    line-height: 1.65;
    margin: 0.45rem 0 0 1.25rem;
    padding: 0;
  }

  .spec-list li {
    margin-block: 0.35rem;
  }

  .spec-table {
    background-color: var(--surface-container-lowest);
    color: var(--on-surface);
    min-width: 36rem;
    width: 100%;
  }

  .table-scroll {
    max-width: 100%;
    overflow-x: auto;
    width: 100%;
  }

  @media (max-width: 680px) {
    .portal-tab {
      flex: 1 1 calc(50% - 0.3rem);
      font-size: 0.82rem;
      padding: 0.45rem 0.65rem;
    }

    .handoff-title {
      font-size: 1.25rem;
    }

    .section-heading {
      font-size: 1.15rem;
    }
  }
</style>
