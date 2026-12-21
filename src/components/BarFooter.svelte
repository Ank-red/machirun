<script lang="ts">
  /** バージョン・ライセンス・各公開アプリとリポジトリへのリンクを表示する共通フッター */
  import {
    COPYLEFT_NOTICE,
    LICENSE_ID,
    MACHIRUN_PORTAL_APPS,
  } from "../core/portalMeta.ts";
</script>

<!-- 共通フッター -->
<footer class="surface-container-low center-align padding">
  <p class="small-text no-margin">
    <b>{__APP_TITLE__} v{__APP_VERSION__}</b>
    / License: <code>{LICENSE_ID}</code>
  </p>
  <p class="small-text">{COPYLEFT_NOTICE}</p>
  <nav class="portal-footer-nav" aria-label="フッターリンク">
    <div class="portal-footer-group">
      <span class="small-text"><strong>公式サイト:</strong></span>
      {#each MACHIRUN_PORTAL_APPS as app (app.id)}
        <a
          class="link small-text"
          href={app.siteUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          {app.name}
        </a>
      {/each}
    </div>
    <div class="portal-footer-group">
      <span class="small-text"><strong>GitHub:</strong></span>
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
    </div>
  </nav>
</footer>
