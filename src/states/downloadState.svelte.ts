import {
  DRIVER_RELEASES_URL,
  DRIVER_REPO_URL,
  DRIVER_SITE_URL,
} from "../core/portalUtils";
import type { PortalDocTab } from "../core/types";

export { DRIVER_RELEASES_URL, DRIVER_REPO_URL, DRIVER_SITE_URL };

/** タブ一覧定義（順序はキーボードナビゲーションと一致させる） */
export const PORTAL_DOC_TABS: readonly {
  id: PortalDocTab;
  label: string;
  icon: string;
}[] = [
  {
    id: "driver",
    label: "Driver 公式配布案内",
    icon: "download",
  },
  {
    id: "guide",
    label: "ポータル使い方ガイド",
    icon: "menu_book",
  },
  {
    id: "spec",
    label: ".mchrn 形式仕様書",
    icon: "description",
  },
];

/** アーカイブ構造のツリー図 */
export const ARCHIVE_TREE_SAMPLE = `example_route.mchrn (ZIP Archive)
├── preset.json                  # 路線・レイヤー・進行パターン定義 (UTF-8, Deflate Level 9)
├── timetable.csv                # OptDia互換 運行ダイヤグラム (UTF-8, Deflate Level 9)
├── image/
│   └── <16文字のhashId>.avif    # 透過対応AVIF画像 (無圧縮 Store Level 0)
└── audio/
    └── <16文字のhashId>.opus    # Ogg Opus音声 (無圧縮 Store Level 0)`;

/** preset.json の構造サンプル */
export const PRESET_JSON_SAMPLE = JSON.stringify(
  {
    meta: { name: "町林駅〜瀬河原線 (下り)" },
    images: {
      a1b2c3d4e5f60001: {
        fileName: "a1b2c3d4e5f60001.avif",
        originalName: "base_normal.png",
      },
    },
    layerSlots: {
      stop: {
        name: "停留所名レイヤー",
        linkedToCsvStop: true,
        defaultItemId: "",
        items: { 0: "a1b2c3d4e5f60002" },
      },
    },
    audios: {
      f1e2d3c4b5a60001: {
        fileName: "f1e2d3c4b5a60001.opus",
        originalName: "announce_01.wav",
      },
    },
    audioGroups: {
      1: {
        name: "チャイム＋始発案内",
        audioIds: ["f1e2d3c4b5a60000", "f1e2d3c4b5a60001"],
      },
    },
    audioSlots: {
      announce: {
        name: "次停留所放送",
        linkedToCsvStop: true,
        inheritPrevious: false,
        items: { 0: "group:1", 1: "__NONE__" },
      },
    },
    lcdGroups: {
      1: {
        name: "通常走行ループ",
        loop: true,
        slides: [
          {
            baseImageId: "a1b2c3d4e5f60001",
            durationSec: 8,
            visibleLayers: ["stop", "fare"],
            layerOverrides: {},
          },
        ],
      },
    },
    stopLcdOverrides: {
      0: { phase_announce: 2 },
    },
    progressionPhases: [
      {
        id: "phase_announce",
        label: "次停留所案内",
        lcdGroupNo: 1,
        playAudioSlots: ["announce"],
        applyAtFirstStop: false,
        applyAtMiddleStops: true,
        applyAtLastStop: true,
      },
    ],
    actions: [],
    interrupts: [
      {
        id: "intr_stop_btn",
        label: "次止まります (降車ボタン)",
        shortcutKey: "Space",
        lcdGroupNo: 2,
        playAudioSlots: [],
        playAudioId: "f1e2d3c4b5a60099",
      },
    ],
  },
  null,
  2,
);

/**
 * URL のクエリパラメータ（`?tab=...`）から有効な初期タブを解決する。
 */
function resolveTabFromLocation(): PortalDocTab {
  if (typeof window === "undefined") {
    return "driver";
  }
  const param = new URLSearchParams(window.location.search).get("tab");
  if (param === "driver" || param === "guide" || param === "spec") {
    return param;
  }
  return "driver";
}

/**
 * ダウンロード誘導・使い方ガイド・仕様書ページの状態管理クラス。
 */
class DownloadState {
  /** 現在選択されている表示タブ */
  activeTab = $state<PortalDocTab>("driver");

  /**
   * ページマウント時に URL クエリから初期タブを反映する。
   */
  syncFromLocation(): void {
    this.activeTab = resolveTabFromLocation();
  }

  /**
   * 表示タブを切り替える。
   */
  selectTab(tab: PortalDocTab): void {
    this.activeTab = tab;
  }

  /**
   * WAI-ARIA Tabs パターンに従ったキーボード操作（左右矢印・Home・End）を処理する。
   */
  handleTabKeydown(event: KeyboardEvent, currentIndex: number): void {
    const count = PORTAL_DOC_TABS.length;
    let nextIndex: number | null = null;

    if (event.key === "ArrowRight") {
      nextIndex = (currentIndex + 1) % count;
    } else if (event.key === "ArrowLeft") {
      nextIndex = (currentIndex - 1 + count) % count;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = count - 1;
    }

    if (nextIndex === null) {
      return;
    }

    const nextTab = PORTAL_DOC_TABS[nextIndex];
    if (!nextTab) {
      return;
    }

    event.preventDefault();
    this.activeTab = nextTab.id;
    const targetButton = document.getElementById(`tab-${nextTab.id}`);
    targetButton?.focus();
  }
}

export const downloadState = new DownloadState();
