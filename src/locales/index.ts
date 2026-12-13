import type { solar2lunar } from "lunar-lite";
import type { Language } from "iztro/lib/data/types";
import zhCN from "./zh-CN";
import zhTW from "./zh-TW";
import koKR from "./ko-KR";
import jaJP from "./ja-JP";
import enUS from "./en-US";
import viVN from "./vi-VN";

const messages: Record<Language, typeof zhCN> = {
  "zh-CN": zhCN,
  "zh-TW": zhTW,
  "ko-KR": koKR,
  "ja-JP": jaJP,
  "en-US": enUS,
  "vi-VN": viVN,
};

export type MessageKey = keyof typeof zhCN;

export function label(lang: Language, key: MessageKey, age?: number) {
  return (messages[lang] ?? zhCN)[key].replace(
    "{{age}}",
    age?.toString() ?? ""
  );
}

function ordinal(n: number) {
  switch (n) {
    case 1:
      return `${n}st`;
    case 2:
      return `${n}nd`;
    case 3:
      return `${n}rd`;
    default:
      return `${n}th`;
  }
}

export const toLocaleLunarStr = (
  lunarStr: string,
  lunarDate: ReturnType<typeof solar2lunar>,
  lang: Language
) => {
  if (lang === "zh-TW") {
    return lunarStr.replace("闰", "閏").replace("腊", "臘");
  } else if (lang === "en-US") {
    const { lunarMonth, isLeap, lunarDay, lunarYear } = lunarDate;
    return (
      lunarYear +
      "-" +
      lunarMonth +
      "-" +
      lunarDay +
      (isLeap ? `(Leap ${ordinal(lunarMonth)} Month)` : "")
    );
  } else if (lang === "ja-JP") {
    const { lunarMonth, isLeap, lunarDay, lunarYear } = lunarDate;
    return (
      `${lunarYear}年${lunarMonth}月${lunarDay}日` +
      (isLeap ? `（閏${lunarMonth}月）` : "")
    );
  } else if (lang === "ko-KR") {
    const { lunarMonth, isLeap, lunarDay, lunarYear } = lunarDate;
    return (
      `${lunarYear}년 ${lunarMonth}월 ${lunarDay}일` +
      (isLeap ? ` (윤${lunarMonth}월)` : "")
    );
  } else if (lang === "vi-VN") {
    const { lunarMonth, isLeap, lunarDay, lunarYear } = lunarDate;
    return `${lunarDay} Tháng ${lunarMonth}${
      isLeap ? " Nhuận" : ""
    } Năm ${lunarYear}`;
  }
  return lunarStr;
};
