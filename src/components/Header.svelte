<script lang="ts">
  import type { Snippet } from "svelte";
  import type { WebNavPage } from "../core/types";
  import { themeState } from "../states/themeState.svelte";

  let {
    title = "Machirun",
    activePage = "passenger",
    children,
  }: {
    title?: string;
    activePage?: WebNavPage;
    children?: Snippet;
  } = $props();
</script>

<!-- Web版 共通アプリケーションヘッダー -->
<header class="fixed transparent app-header">
  <nav class="toolbar elevate app-toolbar" aria-label="メインナビゲーション">
    <a class="title-link" href="/">
      <i aria-hidden="true">directions_bus</i>
      <span>{title}</span>
    </a>

    <div class="nav-links">
      <a
        class="button transparent round small nav-link"
        class:active-nav={activePage === "passenger"}
        aria-current={activePage === "passenger" ? "page" : undefined}
        href="/"
      >
        <i aria-hidden="true">departure_board</i>
        <span>運行位置案内</span>
      </a>
      <a
        class="button transparent round small nav-link"
        class:active-nav={activePage === "map"}
        aria-current={activePage === "map" ? "page" : undefined}
        href="/city-map/"
      >
        <i aria-hidden="true">map</i>
        <span>マップ</span>
      </a>
      <a
        class="button transparent round small nav-link"
        class:active-nav={activePage === "download"}
        aria-current={activePage === "download" ? "page" : undefined}
        href="/download/"
      >
        <i aria-hidden="true">menu_book</i>
        <span>案内・Driver</span>
      </a>
    </div>

    <button
      type="button"
      class="circle transparent small theme-toggle"
      aria-label={themeState.toggleLabel}
      aria-pressed={themeState.isDark}
      title={themeState.toggleLabel}
      onclick={() => themeState.toggle()}
    >
      <i aria-hidden="true">{themeState.toggleIcon}</i>
    </button>

    {#if children}
      <div class="extra-slot">
        {@render children()}
      </div>
    {/if}
  </nav>
</header>

<style>
  .app-header {
    align-items: center;
    background-color: transparent;
    block-size: auto;
    display: flex;
    flex-direction: column;
    inline-size: 100%;
    min-block-size: 0;
    padding: 0.5rem 0.75rem 0;
  }

  .app-toolbar {
    align-items: center;
    align-self: center;
    background-color: var(--surface-container);
    border: 1px solid var(--outline-variant);
    border-radius: 1.5rem;
    color: var(--on-surface);
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
    inline-size: 100%;
    justify-content: space-between;
    max-inline-size: 75rem;
    min-block-size: 3.5rem;
    min-inline-size: 0;
    padding: 0.5rem 0.75rem;
    white-space: normal;
  }

  .app-toolbar > :global(*) {
    min-width: 0;
  }

  .title-link {
    align-items: center;
    border-radius: 9999px;
    color: var(--on-surface);
    display: inline-flex;
    flex: 0 1 auto;
    font-size: 1.15rem;
    font-weight: 700;
    gap: 0.45rem;
    min-block-size: 2.25rem;
    order: 1;
    padding: 0.25rem 0.5rem;
    text-decoration: none;
    user-select: none;
  }

  .title-link:hover {
    background-color: var(--surface-container-high);
  }

  .nav-links {
    align-items: center;
    display: flex;
    flex: 0 1 auto;
    flex-wrap: wrap;
    gap: 0.25rem;
    justify-content: flex-end;
    margin-inline-start: auto;
    min-width: 0;
    order: 2;
  }

  .app-toolbar .nav-links .nav-link {
    background-color: transparent;
    block-size: auto;
    color: var(--on-surface);
    flex: 0 1 auto;
    font-size: 0.875rem;
    font-weight: 600;
    gap: 0.35rem;
    min-block-size: 2.25rem;
    min-inline-size: 0;
    padding: 0.35rem 0.75rem;
    white-space: nowrap;
  }

  .app-toolbar .nav-links .nav-link:hover {
    background-color: var(--surface-container-high);
  }

  .app-toolbar .nav-links .nav-link.active-nav {
    background-color: var(--secondary-container);
    color: var(--on-secondary-container);
  }

  .theme-toggle {
    background-color: transparent;
    border: 1px solid var(--outline-variant);
    color: var(--on-surface);
    flex: 0 0 auto;
    min-block-size: 2.25rem;
    min-inline-size: 2.25rem;
    order: 3;
    padding: 0;
  }

  .theme-toggle:hover {
    background-color: var(--surface-container-high);
  }

  .extra-slot {
    flex: 0 1 auto;
    min-width: 0;
    order: 4;
  }

  @media (max-width: 680px) {
    .app-header {
      padding: 0.45rem 0.5rem 0;
    }

    .app-toolbar {
      border-radius: 1.15rem;
      gap: 0.4rem;
      padding: 0.45rem 0.55rem;
    }

    .theme-toggle {
      margin-inline-start: auto;
      order: 2;
    }

    .nav-links {
      flex: 1 1 100%;
      inline-size: 100%;
      justify-content: center;
      margin-inline-start: 0;
      order: 3;
    }

    .app-toolbar .nav-links .nav-link {
      font-size: 0.82rem;
      padding: 0.3rem 0.6rem;
    }
  }
</style>
