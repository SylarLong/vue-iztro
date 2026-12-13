import { createApp, defineComponent, h, nextTick, reactive } from "vue";
import { Iztrolabe } from "../src/entry";
import type { IztrolabeProps } from "../src";

const base: IztrolabeProps = {
  birthday: "2000-8-16",
  birthTime: 3,
  gender: "female",
  birthdayType: "solar",
  lang: "zh-CN",
  horoscopeDate: "2025-6-21",
  horoscopeHour: 11,
};
const state = reactive({
  input: base,
  second: undefined as IztrolabeProps | undefined,
});
const Fixture = defineComponent({
  setup: () => () =>
    [
      h(Iztrolabe, { ...state.input, id: "vue-first" }),
      state.second &&
        h(Iztrolabe, {
          ...state.second,
          id: "vue-second",
          style: "--iztro-color-hourly: rgb(1, 2, 3)",
        }),
    ],
});
createApp(Fixture).mount("#vue");

export async function show(
  input: Partial<IztrolabeProps> = {},
  second?: Partial<IztrolabeProps>
) {
  state.input = { ...base, ...input };
  state.second = second && { ...base, ...second };
  await nextTick();
}

Object.assign(window, { show });
