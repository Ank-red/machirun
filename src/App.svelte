<script lang="ts">
  /** 乗客向け町林市バス運行位置案内ポータルのルート画面 */
  import BarFooter from "./components/BarFooter.svelte";
  import BarHeader from "./components/BarHeader.svelte";
  import { DRIVER_SITE_URL } from "./core/portalMeta.ts";
</script>

<BarHeader title="Machirun" />

<!-- 乗客向け運行位置案内・ポータルトップ -->
<main class="responsive">
  <article class="border round large-padding center-align">
    <i class="extra primary-text" aria-hidden="true">directions_bus</i>
    <h5>町林市バス 運行位置案内</h5>
    <p>
      乗客向けのリアルタイム運行位置案内機能は現在準備中です。<br />
      運転手向けデスクトップアプリ（Machirun Driver）は公式サイトから入手できます。
    </p>
    <a
      class="button"
      href={DRIVER_SITE_URL}
      target="_blank"
      rel="noopener noreferrer"
    >
      <i aria-hidden="true">open_in_new</i>
      <span>Machirun Driver 公式サイト</span>
    </a>
  </article>

  {#if __APP_README_HTML__}
    <article class="border round">
      <details>
        <summary class="row">
          <i aria-hidden="true">help</i>
          <span class="max">このポータルの使い方・概要をここで読む</span>
          <i aria-hidden="true">expand_more</i>
        </summary>
        <div class="readme-content">
          <!-- ビルド時に @ankred/toolkit-dev でサニタイズ済み HTML -->
          {@html __APP_README_HTML__}
        </div>
      </details>
    </article>
  {/if}
</main>

<BarFooter />
