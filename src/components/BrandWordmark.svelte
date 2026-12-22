<!-- Machirun 各アプリのブランドロゴテキスト（CSS mask-image によるライト／ダーク配色追従・余白トリミング描画） -->
<script lang="ts">
  import { getPortalApp } from "../core/portalMeta.ts";
  import type { PortalAppId } from "../core/types.ts";

  let {
    app,
    height = "1.5rem",
    alt,
  }: {
    /** 表示対象の公開アプリ識別子 */
    app: PortalAppId;
    /** ロゴの実効高さ CSS 値（既定: `"1.5rem"` ≈ 24px） */
    height?: string;
    /** スクリーンリーダー向け代替テキスト（省略時はアプリ名） */
    alt?: string;
  } = $props();

  const entry = $derived(getPortalApp(app));
  const spec = $derived(entry.wordmark);
  const wordmarkUrl = $derived(
    `url("${import.meta.env.BASE_URL}Machirun_${spec.fileStem}.svg")`,
  );
  const label = $derived(alt ?? entry.name);
</script>

<span
  class="brand-wordmark"
  data-brand={app}
  style={`--wordmark-h: ${height}; --wordmark-url: ${wordmarkUrl}; --wordmark-crop-w: ${spec.cropWidth}; --wordmark-crop-h: ${spec.cropHeight}; --wordmark-light: ${spec.lightColor}; --wordmark-dark: ${spec.darkColor};`}
  role="img"
  aria-label={label}
>
  <span class="brand-wordmark-mask" aria-hidden="true"></span>
</span>

<style>
  /* viewBox="0 0 1500 500" のうち上下余白（y≈154..346）および左右余白をトリミングして中央揃えする */
  .brand-wordmark {
    position: relative;
    display: inline-block;
    flex-shrink: 1;
    min-inline-size: 0;
    block-size: var(--wordmark-h, 1.5rem);
    aspect-ratio: var(--wordmark-crop-w) / var(--wordmark-crop-h);
    max-inline-size: 100%;
    overflow: hidden;
    vertical-align: middle;
  }

  .brand-wordmark-mask {
    position: absolute;
    inline-size: calc(100% * 1500 / var(--wordmark-crop-w));
    block-size: calc(100% * 500 / var(--wordmark-crop-h));
    inset-inline-start: 50%;
    inset-block-start: 50%;
    transform: translate(-50%, -50%);
    background-color: var(--wordmark-light);
    -webkit-mask-image: var(--wordmark-url);
    -webkit-mask-position: center;
    -webkit-mask-repeat: no-repeat;
    -webkit-mask-size: contain;
    mask-image: var(--wordmark-url);
    mask-position: center;
    mask-repeat: no-repeat;
    mask-size: contain;
  }

  :global(body.dark) .brand-wordmark-mask {
    background-color: var(--wordmark-dark);
  }
</style>
