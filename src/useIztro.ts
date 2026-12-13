import { computed, type Ref } from "vue";
import { astro, data, util } from "iztro";
import { resolveConfig, withConfig } from "iztro/lib/astro/config.js";
import { t, withLanguage } from "iztro/lib/i18n/index.js";
import type { Algorithm, AstroType, IztrolabeProps } from "./types";
import { describeDate } from "./horoscopeDate";

export function useIztro(
  props: IztrolabeProps,
  algorithm: Ref<Algorithm>,
  astroType: Ref<AstroType>,
  date: Ref<string | Date>,
  hour: Ref<number>
) {
  const language = computed(
    () => props.lang ?? props.options?.language ?? astro.getLanguage()
  );
  const chart = computed(() => {
    if (!props.birthday) return;

    const config = {
      ...props.options,
      algorithm: algorithm.value,
      language: language.value,
    };
    try {
      const astrolabe = astro.withOptions({
        dateStr: props.birthday,
        timeIndex: props.birthTime,
        gender: props.gender,
        type: props.birthdayType,
        isLeapMonth: props.isLeapMonth,
        fixLeap: props.fixLeap,
        astroType: algorithm.value === "default" ? "heaven" : astroType.value,
        language: language.value,
        config,
      });

      // The standalone helpers resolve translations and four transformations from
      // the active context. Capture the same settings that generated this chart.
      const settings = resolveConfig(config);
      const mutagens = withConfig(settings, () =>
        withLanguage(
          language.value,
          () =>
            new Map(
              data.HEAVENLY_STEMS.map((stem) => [
                stem,
                util.getMutagensByHeavenlyStem(t(stem)),
              ])
            )
        )
      );
      return { astrolabe, mutagens };
    } catch {
      // An incomplete or invalid birth form should clear the previous chart.
      return;
    }
  });
  const astrolabe = computed(() => chart.value?.astrolabe);
  const displayDate = computed(() => describeDate(date.value));
  const horoscope = computed(() => {
    const solar = displayDate.value?.solar;
    if (
      !astrolabe.value ||
      !solar ||
      !Number.isInteger(hour.value) ||
      hour.value < 0 ||
      hour.value > 12
    )
      return;
    return astrolabe.value.horoscope(solar, hour.value);
  });

  return {
    astrolabe,
    horoscope,
    displayDate,
    language,
    mutagens: computed(() => chart.value?.mutagens),
  };
}
