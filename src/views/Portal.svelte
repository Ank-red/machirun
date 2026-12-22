<script lang="ts">
  /** 町林市向け公開アプリを案内する総合ポータルトップ画面（浅いセマンティック構造） */
  import BrandWordmark from "../components/BrandWordmark.svelte";
  import { MACHIRUN_PORTAL_APPS } from "../core/portalMeta.ts";
  import { routerState } from "../states/routerState.svelte.ts";
</script>

<!-- ヒーローセクション -->
<section
  id="hero"
  class="portal-hero border round surface-container-low center-align"
  aria-labelledby="hero-title"
>
  <i class="extra primary-text" aria-hidden="true">directions_bus</i>
  <h1 id="hero-title" class="h4 small">Machirun（まちるん）</h1>
  <p>
    VRChat ワールド「町林市 -
    ドライブ＆フライト」向けの交通・地図・現地調査ポータルです。<br />
    移動・運転・現地調査それぞれの目的に合わせた公開アプリをまとめています。
  </p>
  <p class="small-text portal-hero-note">
    ※ 将来のバスリアルタイム運行位置案内は Machirun Navigator へ統合予定です。
  </p>
  <p class="portal-hero-actions">
    <a class="button" href="/navigator/">
      <i aria-hidden="true">map</i>
      <span>町林市マップを開く</span>
    </a>
    <a class="button border" href="#apps">
      <i aria-hidden="true">apps</i>
      <span>アプリ一覧へ</span>
    </a>
  </p>
</section>

<!-- 公開アプリラインナップ -->
<section id="apps" class="portal-section" aria-labelledby="apps-heading">
  <h2 id="apps-heading" class="h5 small portal-section-title">
    公開アプリラインナップ
  </h2>
  <div class="grid">
    {#each MACHIRUN_PORTAL_APPS as app (app.id)}
      <article class="s12 m12 l4 border round padding portal-app-card">
        <h3 class="portal-card-heading">
          <i class="large primary-text" aria-hidden="true">{app.icon}</i>
          <BrandWordmark app={app.id} height="1.375rem" alt={app.name} />
        </h3>
        <p class="portal-app-badge">
          <span class="chip no-margin">{app.badge}</span>
        </p>
        <p class="portal-app-description">{app.description}</p>
        <p class="portal-app-actions">
          {#if app.primaryLink.kind === "spa"}
            <a
              class="button"
              href={app.primaryLink.href}
              onclick={(event) =>
                routerState.handleLinkClick(event, app.primaryLink.href)}
            >
              <i aria-hidden="true">{app.primaryLink.icon}</i>
              <span>{app.primaryLink.label}</span>
            </a>
          {:else if app.primaryLink.kind === "subapp"}
            <a class="button" href={app.primaryLink.href}>
              <i aria-hidden="true">{app.primaryLink.icon}</i>
              <span>{app.primaryLink.label}</span>
            </a>
          {:else}
            <a
              class="button"
              href={app.primaryLink.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              <i aria-hidden="true">{app.primaryLink.icon}</i>
              <span>{app.primaryLink.label}</span>
            </a>
          {/if}

          {#if app.secondaryLink.kind === "spa"}
            <a
              class="button border"
              href={app.secondaryLink.href}
              onclick={(event) =>
                routerState.handleLinkClick(event, app.secondaryLink.href)}
            >
              <i aria-hidden="true">{app.secondaryLink.icon}</i>
              <span>{app.secondaryLink.label}</span>
            </a>
          {:else if app.secondaryLink.kind === "subapp"}
            <a class="button border" href={app.secondaryLink.href}>
              <i aria-hidden="true">{app.secondaryLink.icon}</i>
              <span>{app.secondaryLink.label}</span>
            </a>
          {:else}
            <a
              class="button border"
              href={app.secondaryLink.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              <i aria-hidden="true">{app.secondaryLink.icon}</i>
              <span>{app.secondaryLink.label}</span>
            </a>
          {/if}
        </p>
      </article>
    {/each}
  </div>
</section>

{#if __APP_README_HTML__}
  <section
    id="guide"
    class="portal-section"
    aria-label="ポータルの使い方・概要"
  >
    <details class="border round portal-guide">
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
  </section>
{/if}
