/** テーマ・ルーター初期化と Svelte ルートアプリの `<body>` 直下マウントを行う起動エントリー */
import "@fontsource-variable/noto-sans-jp";
import "@fontsource/monaspace-neon";
import "@fontsource/monaspace-neon/700.css";
import "aquarim/styles.css";
import "./app.css";
import { mount } from "svelte";
import App from "./App.svelte";
import { registerPortalIcons } from "./core/portalIcons.ts";
import { routerState } from "./states/routerState.svelte.ts";
import { themeState } from "./states/themeState.svelte.ts";

registerPortalIcons();
themeState.initialize();
routerState.initialize();

/** ポータルアプリケーションのマウントインスタンス（`<body>` 直下） */
const app = mount(App, {
  target: document.body,
});

export default app;
