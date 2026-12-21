<script lang="ts">
  /** Machirun シリーズ総合ポータルのルート画面 */
  import BarFooter from "./components/BarFooter.svelte";
  import BarHeader from "./components/BarHeader.svelte";
  import {
    MACHIRUN_PORTAL_APPS,
    NAVIGATOR_WEB_URL,
  } from "./core/portalMeta.ts";
</script>

<BarHeader title="Machirun" />

<!-- 町林市向け総合ポータル -->
<main class="responsive">
  <!-- ヒーローセクション -->
  <section aria-labelledby="hero-title">
    <article
      class="border round large-padding center-align surface-container-low"
    >
      <i class="extra primary-text" aria-hidden="true">directions_bus</i>
      <h1 id="hero-title" class="h4 small">Machirun（まちるん）</h1>
      <p>
        VRChat ワールド「町林市 -
        ドライブ＆フライト」向けの交通・地図・現地調査ポータルです。<br />
        移動・運転・現地調査それぞれの目的に合わせた公開アプリをまとめています。
      </p>
      <div class="row center-align wrap portal-hero-actions">
        <a
          class="button"
          href={NAVIGATOR_WEB_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          <i aria-hidden="true">map</i>
          <span>町林市マップを開く</span>
        </a>
        <a class="button border" href="#apps">
          <i aria-hidden="true">apps</i>
          <span>アプリ一覧へ</span>
        </a>
      </div>
    </article>
  </section>

  <!-- シリーズラインナップ -->
  <section id="apps" class="portal-section" aria-labelledby="apps-heading">
    <h2 id="apps-heading" class="h5 small portal-section-title">
      公開アプリラインナップ
    </h2>
    <div class="grid">
      {#each MACHIRUN_PORTAL_APPS as app (app.id)}
        <article class="s12 m12 l4 border round padding portal-app-card">
          <div class="row">
            <i class="large primary-text" aria-hidden="true">{app.icon}</i>
            <div class="max portal-min-w0">
              <h3 class="h5 small no-margin">{app.name}</h3>
            </div>
          </div>
          <div class="portal-app-badge">
            <span class="chip no-margin">{app.badge}</span>
          </div>
          <p class="portal-app-description">{app.description}</p>
          <div class="portal-app-actions">
            <a
              class="button"
              href={app.primaryLink.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              <i aria-hidden="true">{app.primaryLink.icon}</i>
              <span>{app.primaryLink.label}</span>
            </a>
            <a
              class="button border"
              href={app.secondaryLink.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              <i aria-hidden="true">{app.secondaryLink.icon}</i>
              <span>{app.secondaryLink.label}</span>
            </a>
          </div>
        </article>
      {/each}
    </div>
  </section>

  <!-- リアルタイム運行位置案内（バスロケ）予告カード -->
  <section class="portal-section" aria-labelledby="bus-location-heading">
    <article class="border round padding surface-container-low">
      <div class="row wrap">
        <i class="large secondary-text" aria-hidden="true">schedule</i>
        <div class="max portal-min-w0">
          <h2 id="bus-location-heading" class="h5 small no-margin">
            町林市バス リアルタイム運行位置案内（準備中）
          </h2>
          <p class="no-margin portal-busloc-text">
            将来、本サイト（machirun.ank.red）にて
            <b>Machirun Driver</b>
            と連携した乗客向けバスロケーションシステムを公開予定です。バスの現在位置や運行状況をブラウザから確認できるよう整備を進めています。
          </p>
        </div>
      </div>
    </article>
  </section>

  {#if __APP_README_HTML__}
    <section class="portal-section" aria-label="ポータルの使い方・概要">
      <article class="border round">
        <details>
          <summary class="row">
            <i aria-hidden="true">help</i>
            <span class="max">このポータルの使い方・概要をここで読む</span>
            <i aria-hidden="true">expand_more</i>
          </summary>
          <div class="readme-content">
            <!-- ビルド時に @ankred/toolkit-dev でサニタイズ済み HTML -->
            {@html __APP_README_HTML__}
          </div>
        </details>
      </article>
    </section>
  {/if}
</main>

<BarFooter />
