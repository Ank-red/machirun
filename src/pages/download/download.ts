import "beercss";
import "material-dynamic-colors";
import "../../main.scss";
import { mount } from "svelte";
import { themeState } from "../../states/themeState.svelte";
import DownloadView from "./Download.svelte";

await themeState.initialize();

/** ダウンロード誘導・使い方ガイド・仕様書ページのマウントインスタンス */
const app = mount(DownloadView, {
  target: document.getElementById("app")!,
});

export default app;
