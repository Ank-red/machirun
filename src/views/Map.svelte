<!-- 町林市 地図ビュー (Machirun Map) -->
<section class="map-wrapper round border" aria-label="町林市マップ本体">
  <iframe
    src="/map/index.html"
    title="町林市マップ (Machirun Map)"
    class="map-frame"
  ></iframe>
</section>

<style>
  .map-wrapper {
    background-color: var(--surface-container-lowest);
    border-color: var(--outline-variant);
    height: calc(100dvh - 11.5rem);
    min-height: 26rem;
    overflow: hidden;
    width: 100%;
  }

  .map-frame {
    border: none;
    display: block;
    height: 100%;
    width: 100%;
  }

  @media (max-width: 680px) {
    .map-wrapper {
      height: calc(100dvh - 14rem);
      min-height: 22rem;
    }
  }
</style>
