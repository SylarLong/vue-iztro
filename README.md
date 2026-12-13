# vue-iztro

在 Vue 3 项目中使用 [iztro](https://github.com/SylarLong/iztro) 绘制紫微斗数星盘。组件支持十二宫、四化高亮、三方四正连线，以及大限、流年、流月、流日和流时切换。

[详细文档 · iztro.com](https://iztro.com) · [排盘快速入门](https://iztro.com/quick-start) · [npm](https://www.npmjs.com/package/vue-iztro) · [反馈问题](https://github.com/SylarLong/vue-iztro/issues)

## 在现有项目中集成

以下示例使用 Vue 3.3 及以上版本和 Vite。组件提供 ESM 模块和 TypeScript 类型。

### 1. 安装组件

在项目根目录执行以下命令。组件会自动安装所需的排盘依赖。

```sh
npm install vue-iztro
```

使用 pnpm 时执行 `pnpm add vue-iztro`。

### 2. 引入样式

在入口文件 `src/main.ts` 或 `src/main.js` 中添加一行，保留项目原有的 Vue 初始化代码。

```ts
import "vue-iztro/style.css";
```

### 3. 创建星盘组件

新建 `src/components/BirthChart.vue`，复制以下代码。示例使用阳历生日，出生时辰为卯时。

```vue
<script setup>
import { ref } from "vue";
import { Iztrolabe } from "vue-iztro";

const birthday = ref("2000-08-16");
</script>

<template>
  <label>出生日期 <input v-model="birthday" type="date" /></label>
  <Iztrolabe
    v-if="birthday"
    :birthday="birthday"
    :birth-time="3"
    gender="female"
    birthday-type="solar"
    lang="zh-CN"
    width="100%"
  />
</template>
```

### 4. 在页面中显示星盘

在 `src/App.vue` 中导入并使用组件。已有页面可以把导入语句和组件标签分别放入已有的脚本和模板。

```vue
<script setup>
import BirthChart from "./components/BirthChart.vue";
</script>

<template>
  <main style="max-width: 960px; margin: auto">
    <BirthChart />
  </main>
</template>
```

### 5. 运行并检查

执行 `npm run dev`，打开终端显示的本地地址。页面应显示日期输入框和十二宫星盘。修改日期可重新排盘，点击流时可查看各宫的流时标记。

如果星盘没有网格布局，请检查第 2 步的样式导入。如果星盘为空，请检查日期和时辰，并确认数字属性使用了 Vue 的 `:` 绑定。

## 参数说明

模板使用短横线命名，TypeScript 使用驼峰命名。例如 `:birth-time="3"` 对应 `birthTime`。可从 `vue-iztro` 导入 `IztrolabeProps`、`Algorithm` 和 `AstroType` 类型。

| 必填属性 | 取值 |
| --- | --- |
| `birthday` | 日期字符串，如 `2000-08-16`，按所选历法解释 |
| `birthdayType` | `solar` 阳历，`lunar` 农历 |
| `birthTime` | 时辰索引。0 为早子时，1 至 11 依次为丑至亥时，12 为晚子时 |
| `gender` | 可使用 `male` 或 `female` |

| 可选属性 | 用途 |
| --- | --- |
| `isLeapMonth`、`fixLeap` | 农历生日是否为闰月、是否启用闰月调整 |
| `lang` | 支持 `zh-CN`、`zh-TW`、`en-US`、`ja-JP`、`ko-KR`、`vi-VN`，优先于 `options.language` |
| `options` | iztro 排盘配置，例如 `{ algorithm: 'zhongzhou' }` |
| `astroType` | 中州算法下可选 `heaven` 天盘、`earth` 地盘、`human` 人盘 |
| `horoscopeDate`、`horoscopeHour` | 运限日期和时辰索引，默认使用当地当天和索引 0。服务端渲染时建议指定固定日期和时辰 |
| `width` | 数字按像素处理，也可使用 CSS 长度或百分比 |
| `centerPalaceAlign` | 是否居中显示中宫信息 |

### 从出生时间选择时辰

`birthTime` 和 `horoscopeHour` 使用同一套索引。每个区间包含起始时间，不包含结束时间。例如 05:00 使用索引 3，23:30 使用索引 12。

| 索引 | 时辰 | 时间段 |
| --- | --- | --- |
| 0 | 早子 | 00:00–01:00 |
| 1 | 丑 | 01:00–03:00 |
| 2 | 寅 | 03:00–05:00 |
| 3 | 卯 | 05:00–07:00 |
| 4 | 辰 | 07:00–09:00 |
| 5 | 巳 | 09:00–11:00 |
| 6 | 午 | 11:00–13:00 |
| 7 | 未 | 13:00–15:00 |
| 8 | 申 | 15:00–17:00 |
| 9 | 酉 | 17:00–19:00 |
| 10 | 戌 | 19:00–21:00 |
| 11 | 亥 | 21:00–23:00 |
| 12 | 晚子 | 23:00–次日 00:00 |

### 用 TypeScript 传入农历生日

在 TypeScript 项目中，可以把第 3 步的组件文件替换为以下示例。用 `IztrolabeProps` 检查表单数据，再使用 `v-bind` 一次传入所有参数。

```vue
<script setup lang="ts">
import { Iztrolabe, type IztrolabeProps } from "vue-iztro";

const chart: IztrolabeProps = {
  birthday: "2000-08-16",
  birthdayType: "lunar",
  isLeapMonth: false,
  birthTime: 3,
  gender: "female",
  lang: "zh-CN",
};
</script>

<template>
  <Iztrolabe v-bind="chart" />
</template>
```

### 示例：中州地盘与自定义流时颜色

将第 3 步中的星盘标签替换为以下内容。主题变量只作用于当前星盘。

```vue
<Iztrolabe
  :birthday="birthday"
  :birth-time="3"
  gender="female"
  birthday-type="solar"
  :options="{ algorithm: 'zhongzhou' }"
  astro-type="earth"
  horoscope-date="2025-06-21"
  :horoscope-hour="11"
  style="--iztro-color-hourly: #2866cc"
/>
```

## 本地开发

克隆本仓库后运行 `pnpm install --frozen-lockfile` 和 `pnpm dev` 启动预览。使用 `pnpm typecheck` 进行类型检查，使用 `pnpm verify` 构建并测试双盘状态隔离和服务端渲染。首次执行 `pnpm test` 前运行 `pnpm exec playwright install chromium`。

## 许可证

[MIT](./LICENSE)
