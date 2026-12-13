<script setup lang="ts">
import { computed } from "vue";
import { util } from "iztro";
import type { HoroscopeScope } from "../types";

const props = defineProps<{ index: number; scope?: HoroscopeScope }>();
const points = [
  "0,100",
  "0,75",
  "0,25",
  "0,0",
  "25,0",
  "75,0",
  "100,0",
  "100,25",
  "100,75",
  "100,100",
  "75,100",
  "25,100",
];
const path = computed(() => {
  const index = props.index;
  return [index + 6, index, index + 4, index - 4, index]
    .map((point) => points[util.fixIndex(point)])
    .join(" ");
});
const stroke = computed(() =>
  props.scope ? `var(--iztro-color-${props.scope})` : "rgb(245, 0, 0)"
);
</script>

<template>
  <svg
    class="iztro-palace-line"
    :data-scope="scope"
    :data-index="index"
    aria-hidden="true"
    viewBox="0 0 100 100"
    preserveAspectRatio="none"
  >
    <polyline
      :points="path"
      :style="{ stroke }"
      vector-effect="non-scaling-stroke"
      stroke-opacity="0.5"
      fill="none"
    />
  </svg>
</template>
