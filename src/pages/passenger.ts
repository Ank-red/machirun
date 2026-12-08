import "beercss";
import "material-dynamic-colors";
import "../main.scss";
import { mount } from "svelte";
import { themeState } from "../states/themeState.svelte";
import PassengerApp from "./Passenger.svelte";

await themeState.initialize();

/** 乗客向け案内アプリケーションのマウントインスタンス */
const app = mount(PassengerApp, {
  target: document.getElementById("app")!,
});

export default app;
