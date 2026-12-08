<script lang="ts">
  import Footer from "../components/Footer.svelte";
  import Header from "../components/Header.svelte";
  import { DRIVER_SITE_URL } from "../core/portalUtils";
</script>

<Header title="Machirun" activePage="passenger" />

<!-- 乗客向け運行位置案内・ポータルトップ -->
<main class="responsive passenger-main">
  <article class="border round large-padding center-align hero-card">
    <i class="extra primary-text" aria-hidden="true">directions_bus</i>
    <h1 class="hero-title">町林市バス 運行位置案内</h1>
    <p class="hero-lead">
      乗客向けのリアルタイム運行位置案内機能は現在準備中です。<br />
      公開までの間は、町林市マップおよび運転手向けデスクトップアプリ（Machirun Driver）の公式サイトをご利用いただけます。
    </p>

    <div class="action-nav">
      <a class="button primary" href="/city-map/">
        <i aria-hidden="true">map</i>
        <span>町林市マップを開く</span>
      </a>
      <a class="button border" href="/download/?tab=guide">
        <i aria-hidden="true">menu_book</i>
        <span>ポータル使い方ガイド</span>
      </a>
      <a
        class="button border"
        href={DRIVER_SITE_URL}
        target="_blank"
        rel="noopener noreferrer"
      >
        <i aria-hidden="true">open_in_new</i>
        <span>Machirun Driver 公式サイト</span>
      </a>
    </div>
  </article>

  <section class="portal-cards" aria-label="ポータル機能一覧">
    <article class="border round padding feature-card">
      <div class="feature-header">
        <i class="primary-text" aria-hidden="true">map</i>
        <h2 class="feature-title">町林市マップ</h2>
      </div>
      <p class="feature-desc">
        町林市内のバス路線・停留所・主要施設を地図上で確認できます。共通ヘッダーからいつでもポータルへ戻れます。
      </p>
      <a class="button transparent small feature-link" href="/city-map/">
        <i aria-hidden="true">arrow_forward</i>
        <span>マップを見る</span>
      </a>
    </article>

    <article class="border round padding feature-card">
      <div class="feature-header">
        <i class="primary-text" aria-hidden="true">directions_bus_filled</i>
        <h2 class="feature-title">運転手向けアプリ (Machirun Driver)</h2>
      </div>
      <p class="feature-desc">
        車載器システム・停留所エディタ・放送配信アプリは独立した公式サイトにて配布・使い方案内を行っています。
      </p>
      <a
        class="button transparent small feature-link"
        href={DRIVER_SITE_URL}
        target="_blank"
        rel="noopener noreferrer"
      >
        <i aria-hidden="true">open_in_new</i>
        <span>公式配布サイトへ</span>
      </a>
    </article>
  </section>

  {#if __APP_README_HTML__}
    <details class="border round guide-accordion">
      <summary class="guide-summary">
        <i aria-hidden="true">help</i>
        <span>このポータルの使い方・概要をここで読む</span>
      </summary>
      <div class="guide-body readme-content">
        <!-- ビルド時に @ankred/toolkit-dev でサニタイズ済み HTML -->
        {@html __APP_README_HTML__}
      </div>
    </details>
  {/if}
</main>

<Footer />

<style>
  .passenger-main {
    align-items: center;
    display: flex;
    flex: 1 0 auto;
    flex-direction: column;
    gap: 1.25rem;
    padding: 1.5rem 1rem 2.5rem;
    width: 100%;
  }

  .hero-card {
    background-color: var(--surface-container-low);
    border-color: var(--outline-variant);
    max-inline-size: 52rem;
    width: 100%;
  }

  .hero-title {
    color: var(--on-surface);
    font-size: 1.55rem;
    font-weight: 700;
    line-height: 1.35;
    margin: 0.75rem 0 0.5rem;
  }

  .hero-lead {
    color: var(--on-surface-variant);
    line-height: 1.75;
    margin: 0 auto 1.25rem;
    max-inline-size: 40rem;
  }

  .action-nav {
    display: flex;
    flex-wrap: wrap;
    gap: 0.65rem;
    justify-content: center;
  }

  .action-nav .button {
    max-width: 100%;
  }

  .portal-cards {
    display: grid;
    gap: 1rem;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    max-inline-size: 52rem;
    width: 100%;
  }

  .feature-card {
    background-color: var(--surface-container-low);
    border-color: var(--outline-variant);
    display: flex;
    flex-direction: column;
    gap: 0.65rem;
    margin: 0;
  }

  .feature-header {
    align-items: center;
    display: flex;
    gap: 0.5rem;
  }

  .feature-title {
    color: var(--on-surface);
    font-size: 1.05rem;
    font-weight: 700;
    margin: 0;
  }

  .feature-desc {
    color: var(--on-surface-variant);
    flex: 1 0 auto;
    font-size: 0.9rem;
    line-height: 1.65;
    margin: 0;
  }

  .feature-link {
    align-self: flex-start;
    color: var(--primary);
    padding-inline: 0.5rem;
  }

  .guide-accordion {
    background-color: var(--surface-container-low);
    border: 1px solid var(--outline-variant);
    max-inline-size: 52rem;
    width: 100%;
  }

  .guide-summary {
    align-items: center;
    color: var(--on-surface);
    cursor: pointer;
    display: flex;
    font-weight: 600;
    gap: 0.5rem;
    padding: 0.9rem 1.15rem;
    user-select: none;
  }

  .guide-summary:hover {
    background-color: var(--surface-container);
  }

  .guide-body {
    border-top: 1px solid var(--outline-variant);
    padding: 1.15rem 1.25rem;
  }

  @media (max-width: 680px) {
    .portal-cards {
      grid-template-columns: 1fr;
    }

    .hero-title {
      font-size: 1.35rem;
    }
  }
</style>
