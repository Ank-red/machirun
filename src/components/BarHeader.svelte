<script lang="ts">
  /** ナビゲーション・Web 版マップ誘導・テーマ切替を提供する共通ヘッダー */
  import { Icon, IconButton } from "aquarim/svelte";
  import { routerState } from "../states/routerState.svelte.ts";
  import { themeState } from "../states/themeState.svelte.ts";

  let { title = "Machirun" }: { title?: string } = $props();
</script>

<!-- 共通ヘッダー（見出し要素を使わず正しい h1→h2→h3 階層を維持） -->
<header class="portal-header">
  <nav class="portal-header-nav" aria-label="メインナビゲーション">
    <a
      class="portal-brand-link"
      href="/"
      onclick={(event) => routerState.handleLinkClick(event, "/")}
    >
      <Icon name="directions_bus" size="1.35rem" />
      <strong class="aq-truncate portal-brand-title">{title}</strong>
    </a>

    <div class="portal-header-actions">
      <a
        class="portal-link-btn is-text"
        href="/navigator/"
        aria-label="町林市マップを開く"
      >
        <Icon name="map" size="1.1rem" />
        <span>マップ</span>
      </a>

      <IconButton
        icon={themeState.toggleIcon}
        ariaLabel={themeState.toggleLabel}
        pressed={themeState.isDark}
        title={themeState.toggleLabel}
        onclick={() => themeState.toggle()}
      />
    </div>
  </nav>
</header>

<style>
  .portal-brand-link {
    display: inline-flex;
    align-items: center;
    gap: 0.5rem;
    min-inline-size: 0;
    text-decoration: none;
    color: var(--on-surface);
  }

  .portal-brand-title {
    font-size: 1.125rem;
    font-weight: 700;
    line-height: 1.25;
  }

  .portal-header {
    position: sticky;
    inset-block-start: 0;
    z-index: 40;
    background-color: color-mix(
      in srgb,
      var(--surface-container) 92%,
      transparent
    );
    border-block-end: 1px solid var(--outline-variant);
    backdrop-filter: blur(10px);
  }

  .portal-header-actions {
    display: inline-flex;
    flex-shrink: 0;
    align-items: center;
    gap: 0.35rem;
  }

  .portal-header-nav {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem;
    box-sizing: border-box;
    max-inline-size: 72rem;
    min-block-size: 3.5rem;
    margin-inline: auto;
    padding-inline: max(1rem, env(safe-area-inset-left, 0px))
      max(1rem, env(safe-area-inset-right, 0px));
  }
</style>
