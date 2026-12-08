<script lang="ts">
  import {
    COPYLEFT_NOTICE,
    DRIVER_SITE_URL,
    LICENSE_ID,
  } from "../core/portalUtils";
</script>

<!-- Web版 共通フッター -->
<footer class="portal-footer">
  <div class="footer-inner">
    <div class="footer-meta">
      <span class="footer-brand">{__APP_TITLE__} v{__APP_VERSION__}</span>
      <span class="footer-sep" aria-hidden="true">/</span>
      <span>License: <code>{LICENSE_ID}</code></span>
    </div>

    <p class="footer-copyleft">{COPYLEFT_NOTICE}</p>

    <nav class="footer-links" aria-label="フッターリンク">
      <a href="/city-map/">町林市マップ</a>
      <a href="/download/?tab=guide">ポータル使い方</a>
      <a href={DRIVER_SITE_URL} target="_blank" rel="noopener noreferrer">
        Machirun Driver 公式サイト
      </a>
      <a
        href={__APP_REPOSITORY_URL__}
        target="_blank"
        rel="noopener noreferrer"
      >
        GitHub リポジトリ
      </a>
    </nav>
  </div>
</footer>

<style>
  .portal-footer {
    background-color: var(--surface-container-low);
    border-top: 1px solid var(--outline-variant);
    color: var(--on-surface-variant);
    margin-top: auto;
    min-block-size: auto;
    padding: 1.25rem 1rem;
    width: 100%;
  }

  .footer-inner {
    align-items: center;
    display: flex;
    flex-direction: column;
    gap: 0.45rem;
    margin-inline: auto;
    max-inline-size: 75rem;
    text-align: center;
    width: 100%;
  }

  .footer-meta {
    align-items: center;
    display: flex;
    flex-wrap: wrap;
    font-size: 0.85rem;
    gap: 0.4rem;
    justify-content: center;
  }

  .footer-brand {
    color: var(--on-surface);
    font-weight: 700;
  }

  .footer-copyleft {
    color: var(--on-surface);
    font-size: 0.85rem;
    margin: 0;
  }

  .footer-links {
    display: flex;
    flex-wrap: wrap;
    font-size: 0.82rem;
    gap: 0.4rem 1rem;
    justify-content: center;
    white-space: normal;
  }

  .footer-links a {
    color: var(--primary);
    text-decoration: underline;
    text-underline-offset: 0.18em;
  }

  .footer-links a:hover {
    opacity: 0.85;
  }
</style>
