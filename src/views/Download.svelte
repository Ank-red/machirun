<script lang="ts">
  /** 各公開アプリの最新インストーラ・更新履歴・機能概要を表示する `/download/<app>/` 画面 */
  import type { SegmentedItem } from "aquarim";
  import {
    Accordion,
    Badge,
    Button,
    Callout,
    Card,
    Chip,
    Icon,
    Progress,
    SegmentedButton,
  } from "aquarim/svelte";
  import BrandWordmark from "../components/BrandWordmark.svelte";
  import { getPortalApp } from "../core/portalMeta.ts";
  import {
    formatFileSize,
    formatReleaseDate,
    INSTALLER_PLATFORM_SPECS,
  } from "../core/releaseApi.ts";
  import type { PortalAppId, ReleaseChannel } from "../core/types.ts";
  import { downloadState } from "../states/downloadState.svelte.ts";
  import { routerState } from "../states/routerState.svelte.ts";

  const CHANNEL_ITEMS: readonly SegmentedItem<ReleaseChannel>[] = [
    { value: "stable", label: "安定版" },
    { value: "prerelease", label: "プレリリース" },
  ];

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

  function handleChannelChange(next: string): void {
    downloadState.setChannel(next === "prerelease" ? "prerelease" : "stable");
  }
</script>

<div class="aq-stack aq-gap-4">
  <nav class="portal-breadcrumb" aria-label="パンくずリスト">
    <a
      class="portal-text-link"
      href="/"
      onclick={(event) => routerState.handleLinkClick(event, "/")}
    >
      Machirun トップ
    </a>
    <span aria-hidden="true">/</span>
    <span aria-current="page">{app.name} ダウンロード</span>
  </nav>

  <Card as="section" variant="filled">
    <div
      id="download-hero"
      class="aq-stack aq-gap-3"
      aria-labelledby="download-title"
    >
      <h1 id="download-title" class="download-heading">
        <span class="heading-icon" aria-hidden="true">
          <Icon name={app.icon} size="1.75rem" />
        </span>
        <BrandWordmark app={app.id} height="1.75rem" alt={app.name} />
        <span class="heading-sub">ダウンロード</span>
      </h1>

      <p class="download-summary">{app.download.summary}</p>

      <div class="aq-cluster">
        {#each app.download.supportedOs as os (os)}
          <Chip label={os} />
        {/each}
      </div>

      <div class="aq-cluster">
        {#if app.webAppPath}
          <a class="portal-link-btn" href={app.webAppPath}>
            <Icon name="map" size="1.1rem" />
            <span>Web 版マップを開く</span>
          </a>
        {/if}
        <a
          class="portal-link-btn is-outlined"
          href={app.releasesUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Icon name="history" size="1.1rem" />
          <span>GitHub Releases 一覧</span>
        </a>
        <a
          class="portal-link-btn is-outlined"
          href={app.repoUrl}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Icon name="code" size="1.1rem" />
          <span>ソースコード</span>
        </a>
      </div>
    </div>
  </Card>

  <Card as="section" variant="outlined">
    <div
      id="download-assets"
      class="aq-stack aq-gap-4"
      aria-labelledby="download-assets-heading"
    >
      <div class="channel-bar">
        <h2 id="download-assets-heading" class="section-heading">
          インストーラ取得
        </h2>
        {#if downloadState.hasPrerelease}
          <SegmentedButton
            value={downloadState.channel}
            options={CHANNEL_ITEMS}
            size="sm"
            ariaLabel="リリースチャンネル切替"
            onChange={handleChannelChange}
          />
        {/if}
      </div>

      {#if downloadState.fetchState.status === "loading"}
        <div class="aq-cluster loading-row">
          <Progress variant="ring" size="1.35rem" ariaLabel="読み込み中" />
          <span>最新の配布情報を取得しています…</span>
        </div>
      {:else if downloadState.fetchState.status === "error"}
        <Callout tone="error" title="取得エラー">
          <div class="aq-stack aq-gap-3">
            <p class="no-margin">{downloadState.fetchState.message}</p>
            <div class="aq-cluster">
              <Button
                variant="outlined"
                size="sm"
                icon="refresh"
                onClick={() => void downloadState.load(app, true)}
              >
                再読み込み
              </Button>
              <a
                class="portal-link-btn"
                href={app.releasesUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon name="open_in_new" size="1.05rem" />
                <span>GitHub Releases を開く</span>
              </a>
            </div>
          </div>
        </Callout>
      {:else if !release}
        <div class="aq-stack aq-gap-3">
          <p class="no-margin">現在公開されている配布ファイルはありません。</p>
          <div>
            <a
              class="portal-link-btn is-outlined"
              href={app.releasesUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Icon name="open_in_new" size="1.05rem" />
              <span>GitHub Releases を確認</span>
            </a>
          </div>
        </div>
      {:else}
        <div class="aq-cluster release-meta">
          <Badge value={release.tagName} tone="primary" />
          {#if release.prerelease}
            <Badge value="プレリリース" tone="warning" />
          {:else}
            <Badge value="最新安定版" tone="success" />
          {/if}
          {#if release.publishedAt}
            <span class="aq-muted meta-small">
              公開日:
              <span class="mono">{formatReleaseDate(release.publishedAt)}</span>
            </span>
          {/if}
          <a
            class="portal-text-link meta-small"
            href={release.htmlUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            リリースページ
          </a>
        </div>

        {#if release.assets.length === 0}
          <p class="no-margin">
            このリリースには添付インストーラが見つかりませんでした。
          </p>
        {:else}
          <ul class="asset-list">
            {#each release.assets as asset (asset.name)}
              <li class="asset-item">
                <span class="asset-info">
                  <span class="heading-icon" aria-hidden="true">
                    <Icon
                      name={INSTALLER_PLATFORM_SPECS[asset.platform].icon}
                      size="1.35rem"
                    />
                  </span>
                  <span class="asset-text">
                    <strong>
                      {INSTALLER_PLATFORM_SPECS[asset.platform].label}
                    </strong>
                    <span class="meta-small">
                      {INSTALLER_PLATFORM_SPECS[asset.platform].detail}
                    </span>
                    <span class="aq-muted asset-name">
                      <span class="mono">{asset.name}</span>（<span class="mono"
                        >{formatFileSize(asset.sizeBytes)}</span
                      >）
                    </span>
                  </span>
                </span>
                <a
                  class="portal-link-btn"
                  href={asset.downloadUrl}
                  rel="noopener noreferrer"
                >
                  <Icon name="download" size="1.1rem" />
                  <span>ダウンロード</span>
                </a>
              </li>
            {/each}
          </ul>
        {/if}

        {#if release.noteBlocks.length > 0}
          <section
            id="download-notes"
            class="release-notes"
            aria-labelledby="download-notes-heading"
          >
            <h3 id="download-notes-heading" class="notes-heading">
              <span class="mono">{release.tagName}</span> の更新内容
            </h3>
            {#each release.noteBlocks as block, idx (`${release.id}-${idx}`)}
              {#if block.kind === "heading"}
                <h4 class="notes-subheading">{block.text}</h4>
              {:else if block.kind === "list"}
                <ul class="notes-list">
                  {#each block.items as item (`${idx}-${item}`)}
                    <li>{item}</li>
                  {/each}
                </ul>
              {:else}
                <p class="no-margin">{block.text}</p>
              {/if}
            {/each}
          </section>
        {/if}
      {/if}
    </div>
  </Card>

  <Card as="section" variant="outlined">
    <div
      id="download-about"
      class="aq-stack aq-gap-3"
      aria-labelledby="download-about-heading"
    >
      <h2 id="download-about-heading" class="section-heading">
        主な機能・ご案内
      </h2>
      <ul class="feature-list">
        {#each app.download.highlights as highlight (highlight)}
          <li>{highlight}</li>
        {/each}
      </ul>
      <p class="aq-muted meta-small no-margin">{app.download.note}</p>

      {#if downloadState.olderReleases.length > 0}
        <Accordion title="過去のリリース履歴" icon="history">
          <ul class="history-list">
            {#each downloadState.olderReleases as prev (prev.id)}
              <li class="history-item">
                <span>
                  <strong class="mono">{prev.tagName}</strong>
                  {#if prev.prerelease}
                    <span class="aq-muted meta-small">（プレリリース）</span>
                  {/if}
                  {#if prev.publishedAt}
                    <span class="aq-muted meta-small">
                      — <span class="mono"
                        >{formatReleaseDate(prev.publishedAt)}</span
                      >
                    </span>
                  {/if}
                </span>
                <a
                  class="portal-text-link meta-small"
                  href={prev.htmlUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  リリース詳細
                </a>
              </li>
            {/each}
          </ul>
        </Accordion>
      {/if}
    </div>
  </Card>
</div>

<style>
  .asset-info {
    display: flex;
    flex: 1 1 14rem;
    align-items: center;
    gap: 0.75rem;
    min-inline-size: 0;
  }

  .asset-item {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem;
    padding: 0.85rem 1rem;
    background-color: var(--surface-container-low);
    border: 1px solid var(--outline-variant);
    border-radius: var(--aq-radius-md);
  }

  .asset-list {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .asset-name {
    font-size: 0.8rem;
    overflow-wrap: anywhere;
  }

  .asset-text {
    display: flex;
    flex-direction: column;
    gap: 0.1rem;
    min-inline-size: 0;
  }

  .channel-bar {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 0.75rem;
  }

  .download-heading {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.75rem;
    min-inline-size: 0;
    margin: 0;
    font-size: clamp(1.25rem, 3vw, 1.5rem);
    font-weight: 700;
    line-height: 1.25;
  }

  .download-summary {
    max-inline-size: 52rem;
    margin: 0;
    line-height: 1.6;
  }

  .feature-list {
    margin: 0;
    padding-inline-start: 1.25rem;
    line-height: 1.65;
  }

  .heading-icon {
    display: inline-flex;
    flex-shrink: 0;
    color: var(--primary);
  }

  .heading-sub {
    font-size: 0.85em;
    font-weight: 600;
    opacity: 0.82;
  }

  .history-item {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
    padding-block: 0.35rem;
    border-block-end: 1px solid var(--outline-variant);
  }

  .history-list {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .loading-row {
    align-items: center;
  }

  .meta-small {
    font-size: 0.82rem;
  }

  .no-margin {
    margin: 0;
  }

  .notes-heading {
    margin: 0;
    font-size: 1rem;
    font-weight: 700;
  }

  .notes-list {
    margin: 0;
    padding-inline-start: 1.25rem;
    line-height: 1.6;
  }

  .notes-subheading {
    margin: 0;
    font-size: 0.92rem;
    font-weight: 700;
  }

  .portal-breadcrumb {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 0.35rem;
    font-size: 0.84rem;
  }

  .release-meta {
    align-items: center;
  }

  .release-notes {
    display: flex;
    flex-direction: column;
    gap: 0.6rem;
    padding-block-start: 0.5rem;
    border-block-start: 1px solid var(--outline-variant);
  }

  .section-heading {
    margin: 0;
    font-size: 1.15rem;
    font-weight: 700;
  }
</style>
