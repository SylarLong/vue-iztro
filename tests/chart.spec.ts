import { expect, test } from "@playwright/test";

test("星盘显示十二宫并可切换流时", async ({ page }) => {
  await page.goto("/");
  const chart = page.locator("#vue-first");
  await expect(chart.locator(".iztro-palace")).toHaveCount(12);
  await chart.locator("[data-scope=hourly]").first().click();
  await expect(chart.locator(".iztro-palace-dynamic-name-hourly")).toHaveCount(12);
  await expect(chart.locator(".iztro-palace-line")).toHaveAttribute(
    "data-scope",
    "hourly"
  );
});

test("同页星盘的连线颜色跟随各自主题", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(async () => {
    const { show } = window as typeof window & {
      show(first: { lang: string }, second: { lang: string }): Promise<void>;
    };
    await show({ lang: "en-US" }, { lang: "zh-TW" });
  });
  const first = page.locator("#vue-first");
  const second = page.locator("#vue-second");
  await expect(first.locator(".center-title").first()).toContainText(
    "Basic Information"
  );
  await expect(second.locator(".center-title").first()).toContainText(
    "基本訊息"
  );
  await first.locator("[data-scope=hourly]").first().click();
  await second.locator("[data-scope=hourly]").first().click();
  await expect(first.locator("polyline")).not.toHaveCSS(
    "stroke",
    "rgb(1, 2, 3)"
  );
  await expect(second.locator("polyline")).toHaveCSS("stroke", "rgb(1, 2, 3)");
});
