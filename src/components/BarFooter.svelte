<script lang="ts">
  /** バージョン・ライセンス・各アプリ配布ページおよび GitHub リンクを表示する共通フッター */
  import {
    COPYLEFT_NOTICE,
    LICENSE_ID,
    MACHIRUN_PORTAL_APPS,
  } from "../core/portalMeta.ts";
  import { routerState } from "../states/routerState.svelte.ts";
</script>

<footer class="portal-footer">
  <div class="portal-footer-inner">
    <p class="footer-meta">
      <strong
        >{__APP_TITLE__} <span class="mono">v{__APP_VERSION__}</span></strong
      >
      / License: <code>{LICENSE_ID}</code>
    </p>
    <p class="aq-muted footer-meta">{COPYLEFT_NOTICE}</p>

    <nav class="portal-footer-nav" aria-label="フッターリンク">
      <span class="portal-footer-group">
        <strong>ダウンロード:</strong>
        {#each MACHIRUN_PORTAL_APPS as app (app.id)}
          <a
            class="portal-text-link"
            href={app.downloadPath}
            onclick={(event) =>
              routerState.handleLinkClick(event, app.downloadPath)}
          >
            {app.name}
          </a>
        {/each}
      </span>
      <span class="portal-footer-group">
        <strong>GitHub:</strong>
        {#each MACHIRUN_PORTAL_APPS as app (app.id)}
          <a
            class="portal-text-link"
            href={app.repoUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            {app.name}
          </a>
        {/each}
        <a
          class="portal-text-link"
          href={__APP_REPOSITORY_URL__}
          target="_blank"
          rel="noopener noreferrer"
        >
          Machirun（ポータル）
        </a>
      </span>
    </nav>
  </div>
</footer>

<style>
  .footer-meta {
    margin: 0;
    font-size: 0.82rem;
  }

  .portal-footer {
    margin-block-start: auto;
    padding-block: var(--aq-space-5)
      max(1.25rem, env(safe-area-inset-bottom, 0px));
    padding-inline: max(1rem, env(safe-area-inset-left, 0px))
      max(1rem, env(safe-area-inset-right, 0px));
    text-align: center;
    background-color: var(--surface-container-low);
    border-block-start: 1px solid var(--outline-variant);
  }

  .portal-footer-group {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    align-items: center;
    gap: 0.4rem 1rem;
    font-size: 0.82rem;
  }

  .portal-footer-inner {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.35rem;
    max-inline-size: 72rem;
    margin-inline: auto;
  }

  .portal-footer-nav {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 0.45rem;
    margin-block-start: 0.5rem;
  }
</style>
