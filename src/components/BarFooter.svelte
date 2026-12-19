<script lang="ts">
  /** バージョン・ライセンス・公式リンクを表示する共通フッター */
  import {
    COPYLEFT_NOTICE,
    DRIVER_SITE_URL,
    LICENSE_ID,
  } from "../core/portalMeta.ts";
</script>

<!-- 共通フッター -->
<footer class="surface-container-low center-align padding">
  <p class="small-text no-margin">
    <b>{__APP_TITLE__} v{__APP_VERSION__}</b>
    / License: <code>{LICENSE_ID}</code>
  </p>
  <p class="small-text">{COPYLEFT_NOTICE}</p>
  <nav class="center-align wrap" aria-label="フッターリンク">
    <a
      class="link small-text"
      href={DRIVER_SITE_URL}
      target="_blank"
      rel="noopener noreferrer"
    >
      Machirun Driver 公式サイト
    </a>
    <a
      class="link small-text"
      href={__APP_REPOSITORY_URL__}
      target="_blank"
      rel="noopener noreferrer"
    >
      GitHub リポジトリ
    </a>
  </nav>
</footer>
