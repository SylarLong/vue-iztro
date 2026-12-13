import { normalizeDateStr, solar2lunar } from "lunar-lite";
import type { HoroscopeScope } from "./types";

function localDate(value: string | Date) {
  const [year, month, day] = normalizeDateStr(value);
  const date = new Date(0);
  date.setFullYear(year, month - 1, day);
  date.setHours(0, 0, 0, 0);
  return date;
}

export function describeDate(value: string | Date) {
  const [year, month, day] = normalizeDateStr(value);
  if (![year, month, day].every(Number.isFinite)) return;
  const local = localDate(value);
  if (
    local.getFullYear() !== year ||
    local.getMonth() + 1 !== month ||
    local.getDate() !== day
  )
    return;
  const solar = `${year}-${month}-${day}`;
  try {
    return { solar, lunar: solar2lunar(solar) };
  } catch {
    return;
  }
}

export function stepHoroscope(
  value: string | Date,
  hour: number,
  scope: HoroscopeScope,
  step: number
) {
  const date = localDate(value);
  const direction = Math.sign(step);

  switch (scope) {
    case "hourly":
      hour += direction;
      if (hour > 11) {
        date.setDate(date.getDate() + 1);
        hour = 0;
      } else if (hour < 0) {
        date.setDate(date.getDate() - 1);
        hour = 11;
      }
      break;
    case "daily":
      date.setDate(date.getDate() + direction);
      break;
    case "monthly":
      date.setMonth(date.getMonth() + direction);
      break;
    case "yearly":
    case "decadal":
      date.setFullYear(date.getFullYear() + step);
      break;
  }

  return { date, hour };
}

export function isBeforeBirthday(date: Date, birthday?: string) {
  return !birthday || date < localDate(birthday);
}
