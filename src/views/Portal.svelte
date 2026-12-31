<script lang="ts">
  /** 町林市向け公開アプリを案内する総合ポータルトップ画面（浅いセマンティック構造） */
  import { Accordion, Badge, Card, Icon } from "aquarim/svelte";
  import BrandWordmark from "../components/BrandWordmark.svelte";
  import { MACHIRUN_PORTAL_APPS } from "../core/portalMeta.ts";
  import { routerState } from "../states/routerState.svelte.ts";
</script>

<div class="aq-stack aq-gap-6">
  <!-- ヒーローセクション -->
  <Card as="section" variant="filled">
    <div id="hero" class="portal-hero" aria-labelledby="hero-title">
      <span class="hero-icon" aria-hidden="true">
        <Icon name="directions_bus" size="2.75rem" />
      </span>
      <h1 id="hero-title" class="hero-title">Machirun（まちるん）</h1>
      <p class="hero-lead">
        VRChat ワールド「町林市 -
        ドライブ＆フライト」向けの交通・地図・現地調査ポータルです。<br />
        移動・運転・現地調査それぞれの目的に合わせた公開アプリをまとめています。
      </p>
      <p class="aq-muted hero-note">
        ※ 将来のバスリアルタイム運行位置案内は Machirun Navigator
        へ統合予定です。
      </p>
      <div class="aq-cluster hero-actions">
        <a class="portal-link-btn" href="/navigator/">
          <Icon name="map" size="1.1rem" />
          <span>町林市マップを開く</span>
        </a>
        <a class="portal-link-btn is-outlined" href="#apps">
          <Icon name="apps" size="1.1rem" />
          <span>アプリ一覧へ</span>
        </a>
      </div>
    </div>
  </Card>

  <!-- 公開アプリラインナップ -->
  <section id="apps" class="aq-stack aq-gap-3" aria-labelledby="apps-heading">
    <h2 id="apps-heading" class="section-heading">公開アプリラインナップ</h2>
    <div class="apps-grid">
      {#each MACHIRUN_PORTAL_APPS as app (app.id)}
        <Card as="article" variant="outlined">
          <div class="app-card-body">
            <h3 class="card-heading">
              <span class="card-icon" aria-hidden="true">
                <Icon name={app.icon} size="1.5rem" />
              </span>
              <BrandWordmark app={app.id} height="1.375rem" alt={app.name} />
            </h3>

            <div>
              <Badge value={app.badge} tone="secondary" />
            </div>

            <p class="card-description">{app.description}</p>

            <div class="card-actions">
              {#if app.primaryLink.kind === "spa"}
                <a
                  class="portal-link-btn"
                  href={app.primaryLink.href}
                  onclick={(event) =>
                    routerState.handleLinkClick(event, app.primaryLink.href)}
                >
                  <Icon name={app.primaryLink.icon} size="1.1rem" />
                  <span>{app.primaryLink.label}</span>
                </a>
              {:else if app.primaryLink.kind === "subapp"}
                <a class="portal-link-btn" href={app.primaryLink.href}>
                  <Icon name={app.primaryLink.icon} size="1.1rem" />
                  <span>{app.primaryLink.label}</span>
                </a>
              {:else}
                <a
                  class="portal-link-btn"
                  href={app.primaryLink.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon name={app.primaryLink.icon} size="1.1rem" />
                  <span>{app.primaryLink.label}</span>
                </a>
              {/if}

              {#if app.secondaryLink.kind === "spa"}
                <a
                  class="portal-link-btn is-outlined"
                  href={app.secondaryLink.href}
                  onclick={(event) =>
                    routerState.handleLinkClick(event, app.secondaryLink.href)}
                >
                  <Icon name={app.secondaryLink.icon} size="1.1rem" />
                  <span>{app.secondaryLink.label}</span>
                </a>
              {:else if app.secondaryLink.kind === "subapp"}
                <a
                  class="portal-link-btn is-outlined"
                  href={app.secondaryLink.href}
                >
                  <Icon name={app.secondaryLink.icon} size="1.1rem" />
                  <span>{app.secondaryLink.label}</span>
                </a>
              {:else}
                <a
                  class="portal-link-btn is-outlined"
                  href={app.secondaryLink.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Icon name={app.secondaryLink.icon} size="1.1rem" />
                  <span>{app.secondaryLink.label}</span>
                </a>
              {/if}
            </div>
          </div>
        </Card>
      {/each}
    </div>
  </section>

  {#if __APP_README_HTML__}
    <section id="guide" aria-label="ポータルの使い方・概要">
      <Accordion title="このポータルの使い方・概要をここで読む" icon="help">
        <div class="readme-content">
          <!-- ビルド時に @ankred/toolkit-dev でサニタイズ済み HTML -->
          {@html __APP_README_HTML__}
        </div>
      </Accordion>
    </section>
  {/if}
</div>

<style>
  .app-card-body {
    display: flex;
    flex-direction: column;
    gap: 0.75rem;
    block-size: 100%;
  }

  .apps-grid {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: var(--aq-space-4);
  }

  .card-actions {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    margin-block-start: auto;
  }

  .card-actions > .portal-link-btn {
    inline-size: 100%;
  }

  .card-description {
    margin: 0;
    font-size: 0.9rem;
    line-height: 1.6;
  }

  .card-heading {
    display: flex;
    align-items: center;
    gap: 0.625rem;
    min-inline-size: 0;
    margin: 0;
    font-size: 1rem;
    font-weight: 700;
    line-height: 1.2;
  }

  .card-icon {
    display: inline-flex;
    flex-shrink: 0;
    color: var(--primary);
  }

  .hero-actions {
    justify-content: center;
    margin-block-start: 0.25rem;
  }

  .hero-icon {
    display: inline-flex;
    color: var(--primary);
  }

  .hero-lead {
    max-inline-size: 44rem;
    margin: 0;
    line-height: 1.65;
  }

  .hero-note {
    max-inline-size: 44rem;
    margin: 0;
    font-size: 0.84rem;
  }

  .hero-title {
    max-inline-size: 44rem;
    margin: 0;
    font-size: clamp(1.4rem, 3.2vw, 1.85rem);
    font-weight: 800;
    line-height: 1.25;
  }

  .portal-hero {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.75rem;
    padding: clamp(1rem, 3vw, 2rem) clamp(0.5rem, 2vw, 1.5rem);
    text-align: center;
  }

  .section-heading {
    margin: 0;
    font-size: 1.2rem;
    font-weight: 700;
  }

  @media (max-width: 960px) {
    .apps-grid {
      grid-template-columns: minmax(0, 1fr);
    }
  }
</style>
