<script lang="ts">
  /** バージョン・ライセンス・各アプリ配布ページおよび GitHub リンクを表示する共通フッター */
  import {
    COPYLEFT_NOTICE,
    LICENSE_ID,
    MACHIRUN_PORTAL_APPS,
  } from "../core/portalMeta.ts";
  import { routerState } from "../states/routerState.svelte.ts";
</script>

<footer class="surface-container-low center-align padding">
  <p class="small-text no-margin">
    <b>{__APP_TITLE__} <span class="mono">v{__APP_VERSION__}</span></b>
    / License: <code>{LICENSE_ID}</code>
  </p>
  <p class="small-text no-margin">{COPYLEFT_NOTICE}</p>
  <nav class="portal-footer-nav" aria-label="フッターリンク">
    <span class="portal-footer-group">
      <strong class="small-text">ダウンロード:</strong>
      {#each MACHIRUN_PORTAL_APPS as app (app.id)}
        <a
          class="link small-text"
          href={app.downloadPath}
          onclick={(event) =>
            routerState.handleLinkClick(event, app.downloadPath)}
        >
          {app.name}
        </a>
      {/each}
    </span>
    <span class="portal-footer-group">
      <strong class="small-text">GitHub:</strong>
      {#each MACHIRUN_PORTAL_APPS as app (app.id)}
        <a
          class="link small-text"
          href={app.repoUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {app.name}
        </a>
      {/each}
      <a
        class="link small-text"
        href={__APP_REPOSITORY_URL__}
        target="_blank"
        rel="noopener noreferrer"
      >
        Machirun（ポータル）
      </a>
    </span>
  </nav>
</footer>
