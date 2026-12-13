<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { astro } from "iztro";
import { withLanguage } from "iztro/lib/i18n/index.js";
import type { HeavenlyStemKey } from "iztro/lib/i18n";
import { scopes, type HoroscopeScope, type IztrolabeProps } from "../types";
import { useIztro } from "../useIztro";
import Izpalace from "./Izpalace.vue";
import IzpalaceCenter from "./IzpalaceCenter.vue";

const props = defineProps<IztrolabeProps>();

const algorithm = ref(props.options?.algorithm ?? "default");
const astroType = ref(props.astroType ?? "heaven");
const date = ref(props.horoscopeDate ?? new Date());
const hour = ref(props.horoscopeHour ?? 0);
const taichiPoint = ref<number>();
const focusedIndex = ref<number>();
const activeStem = ref<HeavenlyStemKey>();
const hoverStem = ref<HeavenlyStemKey>();
const enabledScopes = ref<HoroscopeScope[]>([]);

function syncDate() {
  date.value = props.horoscopeDate ?? new Date();
  hour.value = props.horoscopeHour ?? 0;
}

watch(
  () => props.options?.algorithm,
  (value) => {
    algorithm.value = value ?? "default";
  }
);
watch(
  () => props.astroType,
  (value) => {
    astroType.value = value ?? "heaven";
  }
);
watch([() => props.horoscopeDate, () => props.horoscopeHour], syncDate);
watch(algorithm, () => {
  syncDate();
  taichiPoint.value = undefined;
  activeStem.value = undefined;
  hoverStem.value = undefined;
  focusedIndex.value = undefined;
  enabledScopes.value = [];
});

const { astrolabe, horoscope, displayDate, language, mutagens } = useIztro(
  props,
  algorithm,
  astroType,
  date,
  hour
);
const taichiPalaces = computed(() => {
  const index = taichiPoint.value;
  if (index !== undefined) {
    return withLanguage(language.value, () => astro.getPalaceNames(index));
  }
});
const scopePriority = [...scopes].reverse();
const lineScope = computed(() =>
  scopePriority.find((scope) => enabledScopes.value.includes(scope))
);
const lineIndex = computed(() => {
  const scope = lineScope.value;
  return scope ? horoscope.value?.[scope].index : undefined;
});
const width = computed(() =>
  typeof props.width === "number" ? `${props.width}px` : props.width
);

function toggleScope(scope: HoroscopeScope) {
  enabledScopes.value = enabledScopes.value.includes(scope)
    ? enabledScopes.value.filter((item) => item !== scope)
    : [...enabledScopes.value, scope];
}

function toggleTaichi(index: number) {
  taichiPoint.value = taichiPoint.value === index ? undefined : index;
}

function toggleStem(stem: HeavenlyStemKey) {
  activeStem.value = activeStem.value === stem ? undefined : stem;
}
</script>

<template>
  <div class="iztro-astrolabe iztro-astrolabe-theme-default" :style="{ width }">
    <Izpalace
      v-for="palace in astrolabe?.palaces"
      :key="palace.index"
      :palace="palace"
      :horoscope="horoscope"
      :lang="language"
      :taichi-palace="taichiPalaces?.[palace.index]"
      :focused-index="focusedIndex"
      :enabled-scopes="enabledScopes"
      :active-stem="activeStem"
      :hover-stem="hoverStem"
      :mutagens="mutagens"
      @focus="focusedIndex = $event"
      @toggle-scope="toggleScope"
      @toggle-stem="toggleStem"
      @hover-stem="hoverStem = $event"
      @toggle-taichi="toggleTaichi"
    />
    <IzpalaceCenter
      :astrolabe="astrolabe"
      :horoscope="horoscope"
      :date="date"
      :display-date="displayDate"
      :hour="hour"
      :align="centerPalaceAlign"
      :lang="language"
      :algorithm="algorithm"
      :astro-type="astroType"
      :line-scope="lineScope"
      :line-index="lineIndex"
      @algorithm="algorithm = $event"
      @astro-type="astroType = $event"
      @date="
        date = $event.date;
        hour = $event.hour;
      "
    />
  </div>
</template>
