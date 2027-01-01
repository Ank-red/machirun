/** アプリ別ダウンロード画面のリリース取得・安定版／プレリリース切替を管理する Rune ストア */
import { compareReleaseSemver } from "aquarim";
import { fetchAppReleases } from "../core/releaseApi.ts";
import type {
  PortalAppEntry,
  PortalAppId,
  ReleaseChannel,
  ReleaseFetchState,
  ReleaseSummary,
} from "../core/types.ts";

/** 指定アプリのダウンロード情報取得状態および選択チャンネルを管理するクラス。 */
class DownloadState {
  /** 現在選択中のリリースチャンネル（既定: `"stable"`） */
  channel = $state<ReleaseChannel>("stable");

  /** 現在の取得状態 */
  fetchState = $state<ReleaseFetchState>({ status: "loading" });

  /** 現在のリリースチャンネルに対応する表示対象リリース */
  activeRelease = $derived.by<ReleaseSummary | null>(() => {
    if (this.fetchState.status !== "ready") {
      return null;
    }
    if (this.channel === "stable") {
      return this.fetchState.latestStable;
    }
    return this.fetchState.latestPrerelease ?? this.fetchState.latestStable;
  });

  /** 取得済みリリース一覧（古い履歴の表示用、現在選択中のリリースを除く） */
  olderReleases = $derived.by<readonly ReleaseSummary[]>(() => {
    if (this.fetchState.status !== "ready") {
      return [];
    }
    const currentId = this.activeRelease?.id;
    return this.fetchState.releases
      .filter((rel) => rel.id !== currentId)
      .slice(0, 8);
  });

  /** プレリリースが存在するか否か */
  hasPrerelease = $derived(
    this.fetchState.status === "ready" &&
      this.fetchState.latestPrerelease !== null,
  );

  /** 同一アプリ情報のメモリ内キャッシュ */
  private readonly cache = new Map<PortalAppId, readonly ReleaseSummary[]>();

  /** 進行中リクエストの中断コントローラ */
  private activeController: AbortController | null = null;

  /**
   * 対象アプリのリリース一覧を取得する（キャッシュ済み時は即時表示）。
   *
   * @param app 取得対象の公開アプリ定義
   * @param forceRefresh キャッシュを無視して再取得する場合 `true`
   */
  async load(
    app: PortalAppEntry,
    forceRefresh: boolean = false,
  ): Promise<void> {
    this.activeController?.abort();
    this.activeController = null;

    if (!forceRefresh) {
      const cached = this.cache.get(app.id);
      if (cached) {
        this.applyReleases(cached);
        return;
      }
    }

    const controller = new AbortController();
    this.activeController = controller;
    this.fetchState = { status: "loading" };

    try {
      const releases = await fetchAppReleases(app, {
        signal: controller.signal,
        forceRefresh,
      });
      if (controller.signal.aborted) {
        return;
      }
      this.cache.set(app.id, releases);
      this.applyReleases(releases);
    } catch (err) {
      if (controller.signal.aborted) {
        return;
      }
      const message =
        err instanceof Error
          ? err.message
          : "配布情報の取得中に問題が発生しました。";
      this.fetchState = { status: "error", message };
    } finally {
      if (this.activeController === controller) {
        this.activeController = null;
      }
    }
  }

  /**
   * 表示チャンネル（安定版／プレリリース）を切り替える。
   *
   * @param next 切替先チャンネル
   */
  setChannel(next: ReleaseChannel): void {
    this.channel = next;
  }

  /** 進行中の通信を中断する。 */
  dispose(): void {
    this.activeController?.abort();
    this.activeController = null;
  }

  /** リリース一覧から最新安定版・最新プレリリース（安定版より新しい候補のみ）を抽出し状態を確定する。 */
  private applyReleases(releases: readonly ReleaseSummary[]): void {
    const latestStable = releases.find((rel) => !rel.prerelease) ?? null;
    const latestPrerelease =
      releases.find(
        (rel) =>
          rel.prerelease &&
          (!latestStable ||
            compareReleaseSemver(
              rel.tagName,
              latestStable.tagName,
              rel.publishedAt,
              latestStable.publishedAt,
            ) > 0),
      ) ?? null;
    this.fetchState = {
      status: "ready",
      releases,
      latestStable,
      latestPrerelease,
    };
    if (!latestStable && latestPrerelease) {
      this.channel = "prerelease";
    } else if (this.channel === "prerelease" && !latestPrerelease) {
      this.channel = "stable";
    }
  }
}

export const downloadState = new DownloadState();
