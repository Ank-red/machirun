<script lang="ts">
  /** ナビゲーション・公式サイト誘導・テーマ切替を提供する共通ヘッダー */
  import { DRIVER_SITE_URL } from "../core/portalMeta.ts";
  import { themeState } from "../states/themeState.svelte.ts";

  let { title = "Machirun" }: { title?: string } = $props();
</script>

<!-- 共通ヘッダー（狭い画面ではリンク文言を隠してアイコンのみ表示する） -->
<header class="fixed surface-container">
  <nav aria-label="メインナビゲーション">
    <a class="row max" href="/">
      <i aria-hidden="true">directions_bus</i>
      <h6 class="small">{title}</h6>
    </a>
    <a
      class="button transparent"
      href={DRIVER_SITE_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Machirun Driver 公式サイト（新しいタブで開く）"
    >
      <i aria-hidden="true">open_in_new</i>
      <span class="m l">Machirun Driver</span>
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
