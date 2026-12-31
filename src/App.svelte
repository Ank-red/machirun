<script lang="ts">
  /** Machirun シリーズ総合ポータルのルートシェル（`<body>` 直下へ header / main / footer を出力） */
  import BarFooter from "./components/BarFooter.svelte";
  import BarHeader from "./components/BarHeader.svelte";
  import { routerState } from "./states/routerState.svelte.ts";
  import Download from "./views/Download.svelte";
  import Portal from "./views/Portal.svelte";
</script>

<BarHeader title="Machirun" />

<main id="portal-main" class="portal-main">
  {#if routerState.route.kind === "download"}
    <Download appId={routerState.route.appId} />
  {:else}
    <Portal />
  {/if}
</main>

<BarFooter />
