import type { Config, Language } from "iztro/lib/data/types/index.js";
import type { GenderName, StarName } from "iztro/lib/i18n/index.js";

export type Algorithm = NonNullable<Config["algorithm"]>;
export type AstroType = "heaven" | "earth" | "human";

export interface IztrolabeProps {
  birthday: string;
  birthTime: number;
  gender: GenderName;
  birthdayType: "solar" | "lunar";
  isLeapMonth?: boolean;
  fixLeap?: boolean;
  lang?: Language;
  astroType?: AstroType;
  options?: Config;
  width?: number | string;
  horoscopeDate?: string | Date;
  horoscopeHour?: number;
  centerPalaceAlign?: boolean;
}

export const scopes = [
  "decadal",
  "yearly",
  "monthly",
  "daily",
  "hourly",
] as const;
export type HoroscopeScope = (typeof scopes)[number];

export type HoroscopeMutagen = {
  mutagen: StarName[];
  scope: HoroscopeScope;
};
