<script lang="ts">
  /** 各公開アプリの最新インストーラ・更新履歴・機能概要を表示する `/download/<app>/` 画面 */
  import BrandWordmark from "../components/BrandWordmark.svelte";
  import { getPortalApp } from "../core/portalMeta.ts";
  import {
    INSTALLER_PLATFORM_SPECS,
    formatFileSize,
    formatReleaseDate,
  } from "../core/releaseApi.ts";
  import type { PortalAppId } from "../core/types.ts";
  import { downloadState } from "../states/downloadState.svelte.ts";
  import { routerState } from "../states/routerState.svelte.ts";

  let { appId }: { appId: PortalAppId } = $props();

  const app = $derived(getPortalApp(appId));
  const release = $derived(downloadState.activeRelease);

  $effect(() => {
    const currentApp = app;
    void downloadState.load(currentApp);
    return () => {
      downloadState.dispose();
    };
  });
</script>

<nav class="portal-breadcrumb small-text" aria-label="パンくずリスト">
  <a
    class="link"
    href="/"
    onclick={(event) => routerState.handleLinkClick(event, "/")}
  >
    Machirun トップ
  </a>
  <span aria-hidden="true">/</span>
  <span aria-current="page">{app.name} ダウンロード</span>
</nav>

<section
  id="download-hero"
  class="portal-download-hero border round surface-container-low"
  aria-labelledby="download-title"
>
  <h1 id="download-title" class="portal-download-heading">
    <i class="large primary-text" aria-hidden="true">{app.icon}</i>
    <BrandWordmark app={app.id} height="1.75rem" alt={app.name} />
    <span class="portal-download-heading-sub">ダウンロード</span>
  </h1>
  <p class="portal-download-summary">{app.download.summary}</p>
  <p class="portal-os-chips">
    {#each app.download.supportedOs as os (os)}
      <span class="chip no-margin">{os}</span>
    {/each}
  </p>
  <p class="portal-download-hero-actions">
    {#if app.webAppPath}
      <a class="button" href={app.webAppPath}>
        <i aria-hidden="true">map</i>
        <span>Web 版マップを開く</span>
      </a>
    {/if}
    <a
      class="button border"
      href={app.releasesUrl}
      target="_blank"
      rel="noopener noreferrer"
    >
      <i aria-hidden="true">history</i>
      <span>GitHub Releases 一覧</span>
    </a>
    <a
      class="button border"
      href={app.repoUrl}
      target="_blank"
      rel="noopener noreferrer"
    >
      <i aria-hidden="true">code</i>
      <span>ソースコード</span>
    </a>
  </p>
</section>

<section
  id="download-assets"
  class="portal-section border round padding"
  aria-labelledby="download-assets-heading"
>
  <div class="portal-channel-bar">
    <h2 id="download-assets-heading" class="h5 small no-margin">
      インストーラ取得
    </h2>
    {#if downloadState.hasPrerelease}
      <div
        class="portal-channel-buttons"
        role="group"
        aria-label="リリースチャンネル切替"
      >
        <button
          type="button"
          class={downloadState.channel === "stable"
            ? "button"
            : "button border"}
          aria-pressed={downloadState.channel === "stable"}
          onclick={() => downloadState.setChannel("stable")}
        >
          安定版
        </button>
        <button
          type="button"
          class={downloadState.channel === "prerelease"
            ? "button"
            : "button border"}
          aria-pressed={downloadState.channel === "prerelease"}
          onclick={() => downloadState.setChannel("prerelease")}
        >
          プレリリース
        </button>
      </div>
    {/if}
  </div>

  {#if downloadState.fetchState.status === "loading"}
    <p class="row">
      <progress class="circle small" aria-label="読み込み中"></progress>
      <span>最新の配布情報を取得しています…</span>
    </p>
  {:else if downloadState.fetchState.status === "error"}
    <p>{downloadState.fetchState.message}</p>
    <p class="portal-download-hero-actions">
      <button
        type="button"
        class="button border"
        onclick={() => downloadState.load(app, true)}
      >
        <i aria-hidden="true">refresh</i>
        <span>再読み込み</span>
      </button>
      <a
        class="button"
        href={app.releasesUrl}
        target="_blank"
        rel="noopener noreferrer"
      >
        <i aria-hidden="true">open_in_new</i>
        <span>GitHub Releases を開く</span>
      </a>
    </p>
  {:else if !release}
    <p>現在公開されている配布ファイルはありません。</p>
    <a
      class="button border"
      href={app.releasesUrl}
      target="_blank"
      rel="noopener noreferrer"
    >
      <i aria-hidden="true">open_in_new</i>
      <span>GitHub Releases を確認</span>
    </a>
  {:else}
    <p class="portal-release-meta">
      <span class="chip no-margin mono">{release.tagName}</span>
      {#if release.prerelease}
        <span class="chip no-margin">プレリリース</span>
      {:else}
        <span class="chip no-margin">最新安定版</span>
      {/if}
      {#if release.publishedAt}
        <span class="small-text">
          公開日: <span class="mono"
            >{formatReleaseDate(release.publishedAt)}</span
          >
        </span>
      {/if}
      <a
        class="link small-text"
        href={release.htmlUrl}
        target="_blank"
        rel="noopener noreferrer"
      >
        リリースページ
      </a>
    </p>

    {#if release.assets.length === 0}
      <p>このリリースには添付インストーラが見つかりませんでした。</p>
    {:else}
      <ul class="portal-asset-list">
        {#each release.assets as asset (asset.name)}
          <li class="portal-asset-item border round">
            <span class="portal-asset-info">
              <i class="primary-text" aria-hidden="true">
                {INSTALLER_PLATFORM_SPECS[asset.platform].icon}
              </i>
              <span class="portal-asset-text">
                <strong>{INSTALLER_PLATFORM_SPECS[asset.platform].label}</strong
                >
                <span class="small-text">
                  {INSTALLER_PLATFORM_SPECS[asset.platform].detail}
                </span>
                <span class="small-text portal-asset-name">
                  <span class="mono">{asset.name}</span>（<span class="mono"
                    >{formatFileSize(asset.sizeBytes)}</span
                  >）
                </span>
              </span>
            </span>
            <a
              class="button"
              href={asset.downloadUrl}
              rel="noopener noreferrer"
            >
              <i aria-hidden="true">download</i>
              <span>ダウンロード</span>
            </a>
          </li>
        {/each}
      </ul>
    {/if}

    {#if release.noteBlocks.length > 0}
      <section
        id="download-notes"
        class="portal-release-notes"
        aria-labelledby="download-notes-heading"
      >
        <h3 id="download-notes-heading" class="h6 small">
          <span class="mono">{release.tagName}</span> の更新内容
        </h3>
        {#each release.noteBlocks as block, idx (`${release.id}-${idx}`)}
          {#if block.kind === "heading"}
            <h4>{block.text}</h4>
          {:else if block.kind === "list"}
            <ul>
              {#each block.items as item (`${idx}-${item}`)}
                <li>{item}</li>
              {/each}
            </ul>
          {:else}
            <p>{block.text}</p>
          {/if}
        {/each}
      </section>
    {/if}
  {/if}
</section>

<section
  id="download-about"
  class="portal-section border round padding"
  aria-labelledby="download-about-heading"
>
  <h2 id="download-about-heading" class="h5 small no-margin">
    主な機能・ご案内
  </h2>
  <ul class="portal-feature-list">
    {#each app.download.highlights as highlight (highlight)}
      <li>{highlight}</li>
    {/each}
  </ul>
  <p class="small-text">{app.download.note}</p>

  {#if downloadState.olderReleases.length > 0}
    <details class="portal-section">
      <summary class="row">
        <i aria-hidden="true">history</i>
        <span class="max">過去のリリース履歴</span>
        <i aria-hidden="true">expand_more</i>
      </summary>
      <ul class="portal-history-list">
        {#each downloadState.olderReleases as prev (prev.id)}
          <li class="portal-history-item">
            <span>
              <strong class="mono">{prev.tagName}</strong>
              {#if prev.prerelease}
                <span class="small-text">（プレリリース）</span>
              {/if}
              {#if prev.publishedAt}
                <span class="small-text">
                  — <span class="mono"
                    >{formatReleaseDate(prev.publishedAt)}</span
                  >
                </span>
              {/if}
            </span>
            <a
              class="link small-text"
              href={prev.htmlUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              リリース詳細
            </a>
          </li>
        {/each}
      </ul>
    </details>
  {/if}
</section>
