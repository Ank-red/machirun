<script lang="ts">
  /** ナビゲーション・Web 版マップ誘導・テーマ切替を提供する共通ヘッダー */
  import { routerState } from "../states/routerState.svelte.ts";
  import { themeState } from "../states/themeState.svelte.ts";

  let { title = "Machirun" }: { title?: string } = $props();
</script>

<!-- 共通ヘッダー（見出し要素を使わず正しい h1→h2→h3 階層を維持） -->
<header class="fixed surface-container">
  <nav aria-label="メインナビゲーション">
    <a
      class="row max portal-min-w0 portal-brand-link"
      href="/"
      onclick={(event) => routerState.handleLinkClick(event, "/")}
    >
      <i aria-hidden="true">directions_bus</i>
      <strong class="truncate portal-brand-title">{title}</strong>
    </a>
    <a
      class="button transparent"
      href="/navigator/"
      aria-label="町林市マップを開く"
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
