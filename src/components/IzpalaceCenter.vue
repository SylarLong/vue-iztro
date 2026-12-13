<script setup lang="ts">
import { computed } from "vue";
import { data, util } from "iztro";
import { kot, t, withLanguage } from "iztro/lib/i18n/index.js";
import type { GenderName } from "iztro/lib/i18n";
import type { Language } from "iztro/lib/data/types";
import type FunctionalAstrolabe from "iztro/lib/astro/FunctionalAstrolabe";
import type { IFunctionalHoroscope } from "iztro/lib/astro/FunctionalHoroscope";
import {
  isBeforeBirthday,
  stepHoroscope,
  type describeDate,
} from "../horoscopeDate";
import { label, toLocaleLunarStr, type MessageKey } from "../locales";
import {
  scopes,
  type Algorithm,
  type AstroType,
  type HoroscopeScope,
} from "../types";
import CenterItem from "./CenterItem.vue";
import PalaceLine from "./PalaceLine.vue";

const props = defineProps<{
  astrolabe?: FunctionalAstrolabe;
  horoscope?: IFunctionalHoroscope;
  date: string | Date;
  displayDate?: ReturnType<typeof describeDate>;
  hour: number;
  align?: boolean;
  lang: Language;
  algorithm: Algorithm;
  astroType: AstroType;
  lineIndex?: number;
  lineScope?: HoroscopeScope;
}>();
const emit = defineEmits<{
  algorithm: [value: Algorithm];
  astroType: [value: AstroType];
  date: [value: { date: Date; hour: number }];
}>();

const arrowIndex = computed(() => {
  const branch = props.astrolabe?.earthlyBranchOfSoulPalace;
  return (
    props.lineIndex ?? (branch ? util.fixEarthlyBranchIndex(branch) : undefined)
  );
});
const gender = computed(() => kot<GenderName>(props.astrolabe?.gender ?? ""));
const hourLabel = computed(() => {
  const key = data.CHINESE_TIME[props.hour];
  return key ? withLanguage(props.lang, () => t<string>(key)) : "";
});
const buttonKeys = [
  "buttonDecade",
  "buttonYear",
  "buttonMonth",
  "buttonDay",
  "buttonHour",
] as const;
const controls = computed(() =>
  scopes.map((scope, index) => {
    const step = scope === "decadal" ? 10 : 1;
    const previous = stepHoroscope(props.date, props.hour, scope, -step);
    const next = stepHoroscope(props.date, props.hour, scope, step);
    return {
      scope,
      title: text(buttonKeys[index]),
      previous,
      next,
      previousDisabled:
        !props.displayDate ||
        isBeforeBirthday(previous.date, props.astrolabe?.solarDate),
      nextBlocked:
        !props.displayDate ||
        isBeforeBirthday(next.date, props.astrolabe?.solarDate),
    };
  })
);
const forward = computed(() => [...controls.value].reverse());
const horoscopeLunarDate = computed(() => {
  const lunar = props.displayDate?.lunar;
  return lunar && toLocaleLunarStr(lunar.toString(true), lunar, props.lang);
});

function text(key: MessageKey) {
  return label(props.lang, key);
}

const records = computed<[MessageKey, string | undefined][]>(() => {
  const chart = props.astrolabe;
  return [
    ["labelElementType", chart?.fiveElementsClass],
    [
      "labelNominalAge",
      label(props.lang, "age", props.horoscope?.age.nominalAge),
    ],
    ["labelFourPillars", chart?.chineseDate],
    ["labelSolarCalendar", chart?.solarDate],
    [
      "labelLunarCalendar",
      chart &&
        toLocaleLunarStr(chart.lunarDate, chart.rawDates.lunarDate, props.lang),
    ],
    ["labelChineseHour", chart && `${chart.time}(${chart.timeRange})`],
    ["labelChineseZodiacSign", chart?.zodiac],
    ["labelZodiacSign", chart?.sign],
    ["labelSoulRuler", chart?.soul],
    ["labelBodyRuler", chart?.body],
    ["labelSoulPalace", chart?.earthlyBranchOfSoulPalace],
    ["labelBodyPalace", chart?.earthlyBranchOfBodyPalace],
  ];
});
</script>

<template>
  <div
    class="iztro-center-palace"
    :class="{ 'iztro-center-palace-centralize': align }"
  >
    <PalaceLine
      v-if="arrowIndex !== undefined"
      :index="arrowIndex"
      :scope="lineScope"
    />
    <h3 class="center-title">
      <span class="gender" :class="`gender-${gender}`">{{
        gender === "male" ? "♂" : "♀"
      }}</span>
      <span>{{ text("titleBasicInfo") }}</span>
    </h3>
    <div class="astrolabe-selectors">
      <label>
        <span>{{ text("labelAlgorithm") }}</span>
        <select
          :value="algorithm"
          @change="
            emit(
              'algorithm',
              ($event.target as HTMLSelectElement).value as Algorithm
            )
          "
        >
          <option value="default">{{ text("algorithmDefault") }}</option>
          <option value="zhongzhou">{{ text("algorithmZhongzhou") }}</option>
        </select>
      </label>
      <label v-if="algorithm !== 'default'">
        <span>{{ text("labelAstroType") }}</span>
        <select
          :value="astroType"
          @change="
            emit(
              'astroType',
              ($event.target as HTMLSelectElement).value as AstroType
            )
          "
        >
          <option value="heaven">{{ text("astroTypeHeaven") }}</option>
          <option value="earth">{{ text("astroTypeEarth") }}</option>
          <option value="human">{{ text("astroTypeHuman") }}</option>
        </select>
      </label>
    </div>
    <ul class="basic-info">
      <CenterItem
        v-for="[key, content] in records"
        :key="key"
        :title="text(key)"
        :content="content"
      />
    </ul>
    <h3 class="center-title">{{ text("titleHoroscopeInfo") }}</h3>
    <ul class="basic-info">
      <CenterItem
        :title="text('labelLunarCalendar')"
        :content="horoscopeLunarDate"
      />
      <li
        class="solar-horoscope"
        :class="{ 'solar-horoscope-centralize': align }"
      >
        <div class="iztro-palace-center-item">
          <label>{{ text("labelSolarCalendar") }}：</label>
          <span>{{ displayDate?.solar }}</span>
        </div>
        <span class="today" @click="emit('date', { date: new Date(), hour })">{{
          text("buttonNow")
        }}</span>
      </li>
    </ul>
    <div class="horo-buttons">
      <span
        v-for="item in controls"
        :key="item.scope"
        class="center-button"
        :class="{ disabled: item.previousDisabled }"
        :aria-disabled="item.previousDisabled"
        @click="!item.previousDisabled && emit('date', item.previous)"
        >◀{{ item.title }}</span
      >
      <span class="center-horo-hour">{{ hourLabel }}</span>
      <span
        v-for="item in forward"
        :key="item.scope"
        class="center-button"
        @click="!item.nextBlocked && emit('date', item.next)"
        >{{ item.title }}▶</span
      >
    </div>
    <a
      class="iztro-copyright"
      href="https://github.com/sylarlong/iztro"
      target="_blank"
      rel="noopener"
    >
      <i>Powered by <code>iztro</code></i>
    </a>
  </div>
</template>
