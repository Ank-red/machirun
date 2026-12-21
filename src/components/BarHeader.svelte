<script lang="ts">
  /** ナビゲーション・マップ誘導・テーマ切替を提供する共通ヘッダー */
  import { NAVIGATOR_WEB_URL } from "../core/portalMeta.ts";
  import { themeState } from "../states/themeState.svelte.ts";

  let { title = "Machirun" }: { title?: string } = $props();
</script>

<!-- 共通ヘッダー（狭い画面でもタイトルと操作ボタンが重ならない構成） -->
<header class="fixed surface-container">
  <nav aria-label="メインナビゲーション">
    <a class="row max portal-min-w0" href="/">
      <i aria-hidden="true">directions_bus</i>
      <h6 class="small truncate no-margin">{title}</h6>
    </a>
    <a
      class="button transparent"
      href={NAVIGATOR_WEB_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="町林市マップを開く（新しいタブで開く）"
    >
      <i aria-hidden="true">map</i>
      <span>マップ</span>
    </a>
    <button
      type="button"
      class="circle transparent"
      aria-label={themeState.toggleLabel}
      aria-pressed={themeState.isDark}
      title={themeState.toggleLabel}
      onclick={() => themeState.toggle()}
    >
      <i aria-hidden="true">{themeState.toggleIcon}</i>
    </button>
  </nav>
</header>
