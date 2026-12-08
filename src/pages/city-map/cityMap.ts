import "beercss";
import "material-dynamic-colors";
import "../../main.scss";
import { mount } from "svelte";
import { themeState } from "../../states/themeState.svelte";
import CityMap from "./CityMap.svelte";

await themeState.initialize();

/** 町林市マップページのマウントインスタンス */
const app = mount(CityMap, {
  target: document.getElementById("app")!,
});

export default app;
