import type { DefineComponent } from "vue";
import IztrolabeComponent from "./components/Iztrolabe.vue";
import type { IztrolabeProps } from "./types.js";

export const Iztrolabe = IztrolabeComponent as DefineComponent<IztrolabeProps>;
export type { Algorithm, AstroType, IztrolabeProps } from "./types.js";
