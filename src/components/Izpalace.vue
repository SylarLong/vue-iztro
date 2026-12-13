<script setup lang="ts">
import { computed } from "vue";
import { util } from "iztro";
import { kot, t, withLanguage } from "iztro/lib/i18n/index.js";
import type { HeavenlyStemKey, StarName } from "iztro/lib/i18n";
import type { Language } from "iztro/lib/data/types";
import type { IFunctionalHoroscope } from "iztro/lib/astro/FunctionalHoroscope";
import type { IFunctionalPalace } from "iztro/lib/astro/FunctionalPalace";
import { scopes, type HoroscopeScope } from "../types";
import Izstar from "./Izstar.vue";

const props = defineProps<{
  palace: IFunctionalPalace;
  horoscope?: IFunctionalHoroscope;
  lang: Language;
  enabledScopes: HoroscopeScope[];
  taichiPalace?: string;
  focusedIndex?: number;
  activeStem?: HeavenlyStemKey;
  hoverStem?: HeavenlyStemKey;
  mutagens?: ReadonlyMap<HeavenlyStemKey, StarName[]>;
}>();
const emit = defineEmits<{
  focus: [index?: number];
  toggleScope: [scope: HoroscopeScope];
  toggleStem: [stem: HeavenlyStemKey];
  hoverStem: [stem?: HeavenlyStemKey];
  toggleTaichi: [index: number];
}>();

const index = computed(() => props.palace.index);
const stem = computed(() =>
  kot<HeavenlyStemKey>(props.palace.heavenlyStem, "Heavenly")
);
const focusedDistance = computed(() =>
  props.focusedIndex === undefined
    ? undefined
    : util.fixIndex(index.value - props.focusedIndex)
);
const taichiLabel = computed(() => {
  const name = props.taichiPalace;
  return name && kot(name) === "soulPalace" ? "☯" : name;
});
const bodyLabel = computed(() =>
  withLanguage(props.lang, () => t<string>("bodyPalace"))
);
const starContext = computed(() => ({
  lang: props.lang,
  activeStem: props.activeStem,
  hoverStem: props.hoverStem,
  palaceStem: stem.value,
  mutagens: props.mutagens,
  horoscopeMutagens: scopes.flatMap((scope) => {
    const item = props.horoscope?.[scope];
    return item && props.enabledScopes.includes(scope)
      ? [{ scope, mutagen: item.mutagen }]
      : [];
  }),
}));
</script>

<template>
  <div
    class="iztro-palace"
    :class="{
      'focused-palace': focusedDistance === 0,
      'opposite-palace': focusedDistance === 6,
      'surrounded-palace': focusedDistance === 4 || focusedDistance === 8,
    }"
    :style="{ gridArea: `g${index}` }"
    @mouseenter="emit('focus', index)"
    @mouseleave="emit('focus')"
  >
    <div class="iztro-palace-major">
      <Izstar
        v-for="(star, i) in palace.majorStars"
        :key="i"
        :star="star"
        v-bind="starContext"
      />
    </div>
    <div class="iztro-palace-minor">
      <Izstar
        v-for="(star, i) in palace.minorStars"
        :key="i"
        :star="star"
        v-bind="starContext"
      />
    </div>
    <div class="iztro-palace-adj">
      <div>
        <Izstar
          v-for="(star, i) in palace.adjectiveStars.slice(5)"
          :key="i"
          :star="star"
          :lang="lang"
        />
      </div>
      <div>
        <Izstar
          v-for="(star, i) in palace.adjectiveStars.slice(0, 5)"
          :key="i"
          :star="star"
          :lang="lang"
        />
      </div>
    </div>
    <div class="iztro-palace-horo-star">
      <div class="stars">
        <Izstar
          v-for="(star, i) in horoscope?.decadal.stars?.[index]"
          :key="i"
          :star="star"
          :lang="lang"
        />
      </div>
      <div class="stars">
        <Izstar
          v-for="(star, i) in horoscope?.yearly.stars?.[index]"
          :key="i"
          :star="star"
          :lang="lang"
        />
      </div>
    </div>
    <div v-if="horoscope" class="iztro-palace-fate">
      <template v-for="scope in scopes" :key="scope">
        <span
          v-if="horoscope[scope].index === index"
          :class="{
            [`iztro-palace-${scope}-active`]: enabledScopes.includes(scope),
          }"
          :data-scope="scope"
          @click="emit('toggleScope', scope)"
          >{{ horoscope[scope].name }}·{{ horoscope[scope].heavenlyStem }}</span
        >
      </template>
      <span v-if="horoscope.age.index === index">{{ horoscope.age.name }}</span>
    </div>
    <div v-else class="iztro-palace-fate"></div>
    <div class="iztro-palace-footer">
      <div>
        <div class="iztro-palace-lft24">
          <div>{{ palace.changsheng12 }}</div>
          <div>{{ palace.boshi12 }}</div>
        </div>
        <div class="iztro-palace-name" @click="emit('toggleTaichi', index)">
          <span class="iztro-palace-name-wrapper"
            >{{ palace.name
            }}<span class="iztro-palace-name-taichi">{{
              taichiLabel
            }}</span></span
          >
          <span v-if="palace.isBodyPalace" class="iztro-palace-name-body"
            >·{{ bodyLabel }}</span
          >
        </div>
      </div>
      <div>
        <div class="iztro-palace-scope">
          <div class="iztro-palace-scope-age">
            {{ palace.ages.slice(0, 7).join(" ") }}
          </div>
          <div class="iztro-palace-scope-decadal">
            {{ palace.decadal.range.join(" - ") }}
          </div>
        </div>
        <div class="iztro-palace-dynamic-name">
          <template v-for="scope in scopes" :key="scope">
            <span
              v-if="enabledScopes.includes(scope)"
              :class="`iztro-palace-dynamic-name-${scope}`"
              >{{ horoscope?.[scope].palaceNames[index] }}</span
            >
          </template>
        </div>
      </div>
      <div>
        <div class="iztro-palace-rgt24">
          <div>
            {{
              enabledScopes.includes("yearly")
                ? horoscope?.yearly.yearlyDecStar?.suiqian12[index]
                : palace.suiqian12
            }}
          </div>
          <div>
            {{
              enabledScopes.includes("yearly")
                ? horoscope?.yearly.yearlyDecStar?.jiangqian12[index]
                : palace.jiangqian12
            }}
          </div>
        </div>
        <div
          class="iztro-palace-gz"
          :class="{ 'iztro-palace-gz-active': activeStem === stem }"
          @click="emit('toggleStem', stem)"
          @mouseenter="emit('hoverStem', stem)"
          @mouseleave="emit('hoverStem')"
        >
          <span :class="{ 'iztro-palace-gz-active': activeStem === stem }"
            >{{ palace.heavenlyStem }}{{ palace.earthlyBranch }}</span
          >
        </div>
      </div>
    </div>
  </div>
</template>
