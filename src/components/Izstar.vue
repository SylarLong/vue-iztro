<script setup lang="ts">
import { computed } from "vue";
import { data } from "iztro";
import { kot, t, withLanguage } from "iztro/lib/i18n/index.js";
import type { HeavenlyStemKey, MutagenKey, StarName } from "iztro/lib/i18n";
import type { Language } from "iztro/lib/data/types";
import type FunctionalStar from "iztro/lib/star/FunctionalStar";
import type { HoroscopeMutagen } from "../types";

const props = defineProps<{
  star: FunctionalStar;
  lang: Language;
  activeStem?: HeavenlyStemKey;
  hoverStem?: HeavenlyStemKey;
  palaceStem?: HeavenlyStemKey;
  mutagens?: ReadonlyMap<HeavenlyStemKey, StarName[]>;
  horoscopeMutagens?: HoroscopeMutagen[];
}>();

function highlight(stem: HeavenlyStemKey | undefined, prefix: string) {
  const index = stem
    ? props.mutagens?.get(stem)?.indexOf(props.star.name)
    : undefined;
  return index !== undefined && index >= 0
    ? `iztro-star-${prefix}mutagen-${index}`
    : undefined;
}

const natalMutagen = computed(() => {
  const mutagen = props.star.mutagen;
  if (mutagen)
    return `mutagen-${data.MUTAGEN.indexOf(kot<MutagenKey>(mutagen))}`;
});
const selfHighlight = computed(() =>
  !props.activeStem && !props.hoverStem
    ? highlight(props.palaceStem, "self-")
    : undefined
);

function mutagenLabel(index: number) {
  return withLanguage(props.lang, () => t<string>(data.MUTAGEN[index]));
}
</script>

<template>
  <div class="iztro-star" :class="`iztro-star-${star.type}`">
    <span
      class="star-with-mutagen"
      :class="[
        highlight(activeStem, ''),
        highlight(hoverStem, 'hover-'),
        selfHighlight,
        { 'iztro-star-self-mutagen': selfHighlight },
      ]"
      >{{ star.name }}</span
    >
    <i class="iztro-star-brightness">{{ star.brightness }}</i>
    <span
      v-if="star.mutagen"
      class="iztro-star-mutagen"
      :class="natalMutagen"
      >{{ star.mutagen }}</span
    >
    <template v-for="{ scope, mutagen } in horoscopeMutagens" :key="scope">
      <span
        v-if="mutagen.includes(star.name)"
        class="iztro-star-mutagen"
        :class="`mutagen-${scope}`"
        >{{ mutagenLabel(mutagen.indexOf(star.name)) }}</span
      >
    </template>
  </div>
</template>
