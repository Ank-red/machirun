/** テーマ初期化と Svelte ルートアプリのマウントを行う起動エントリー */
import "@fontsource-variable/noto-sans-jp";
import "beercss";
import "material-dynamic-colors";
import "./app.css";
import { mount } from "svelte";
import App from "./App.svelte";
import { themeState } from "./states/themeState.svelte.ts";

await themeState.initialize();

/** 乗客向け案内アプリケーションのマウントインスタンス */
const app = mount(App, {
  target: document.getElementById("app")!,
});

export default app;
