<script lang="ts">
  import Footer from "../../components/Footer.svelte";
  import Header from "../../components/Header.svelte";
  import MapView from "../../views/Map.svelte";
</script>

<Header title="Machirun" activePage="map" />

<main class="responsive city-map-main">
  <div class="map-toolbar">
    <div class="map-heading">
      <h1 class="map-title">町林市マップ</h1>
      <p class="map-subtitle">
        停留所・バス路線・周辺施設を確認できる町林市インタラクティブマップです。
      </p>
    </div>

    <div class="map-actions">
      <a class="button border small" href="/map/">
        <i aria-hidden="true">fullscreen</i>
        <span>全画面で開く</span>
      </a>
    </div>
  </div>

  <MapView />
</main>

<Footer />

<style>
  .city-map-main {
    display: flex;
    flex: 1 0 auto;
    flex-direction: column;
    gap: 0.75rem;
    padding: 1.25rem 0.75rem 1.75rem;
    width: 100%;
  }

  .map-toolbar {
    align-items: center;
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    justify-content: space-between;
  }

  .map-heading {
    min-width: 0;
  }

  .map-title {
    color: var(--on-background);
    font-size: 1.35rem;
    font-weight: 700;
    line-height: 1.3;
    margin: 0;
  }

  .map-subtitle {
    color: var(--on-surface-variant);
    font-size: 0.875rem;
    line-height: 1.5;
    margin: 0.2rem 0 0;
  }

  .map-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.5rem;
  }
</style>
