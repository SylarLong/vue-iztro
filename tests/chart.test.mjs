import assert from "node:assert/strict";
import test from "node:test";
import { astro } from "iztro";
import { createRenderer, createSSRApp, h, nextTick } from "vue";
import { renderToString } from "vue/server-renderer";
import { Iztrolabe as VueChart } from "../dist/index.js";

const base = {
  birthday: "2000-8-16",
  birthTime: 3,
  gender: "female",
  birthdayType: "solar",
  lang: "zh-CN",
  horoscopeDate: "2025-6-21",
  horoscopeHour: 11,
};

function node(type, text) {
  return { type, text, props: {}, children: [], parent: null };
}

function remove(child) {
  const parent = child.parent;
  if (parent) {
    parent.children.splice(parent.children.indexOf(child), 1);
    child.parent = null;
  }
}

const renderer = createRenderer({
  createElement: (type) => node(type),
  createText: (text) => node("#text", text),
  createComment: () => node("#comment"),
  parentNode: (child) => child.parent,
  nextSibling: (child) =>
    child.parent?.children[child.parent.children.indexOf(child) + 1] ?? null,
  setText: (child, text) => {
    child.text = text;
  },
  setElementText: (child, text) => {
    child.children = [];
    child.text = text;
  },
  patchProp: (child, key, _oldValue, value) => {
    child.props[key] = value;
  },
  insert(child, parent, anchor) {
    remove(child);
    parent.children.splice(
      anchor ? parent.children.indexOf(anchor) : parent.children.length,
      0,
      child
    );
    child.parent = parent;
  },
  remove,
});

function mountVue(input) {
  const root = node("root");
  const app = renderer.createApp({ render: () => h(VueChart, input) });
  app.mount(root);
  return {
    root,
    unmount: () => app.unmount(),
  };
}

function classes(item) {
  return (item.props?.class ?? "").split(/\s+/);
}

function findAll(root, predicate) {
  if (!root || typeof root !== "object") return [];
  const children = (root.children ?? []).flatMap((child) =>
    findAll(child, predicate)
  );
  return predicate(root) ? [root, ...children] : children;
}

function text(item) {
  if (typeof item === "string") return item;
  return item.text ?? (item.children ?? []).map(text).join("");
}

function byClass(root, className) {
  return findAll(root, (item) => classes(item).includes(className));
}

function contents(root, className) {
  return byClass(root, className).map((item) => text(item).replace(/\s+/g, ""));
}

test("双盘各自使用语言、四化配置与交互状态", async (t) => {
  const settings = astro.getConfig();
  const first = mountVue({
    ...base,
    lang: undefined,
    options: {
      language: "en-US",
      mutagens: { 甲: ["太阳", "太阴", "紫微", "天机"] },
    },
  });
  const second = mountVue({
    ...base,
    lang: "zh-TW",
    options: { algorithm: "zhongzhou" },
    astroType: "earth",
  });
  t.after(() => {
    first.unmount();
    second.unmount();
  });
  assert.match(contents(first.root, "center-title")[0], /BasicInformation/);
  assert.match(contents(second.root, "center-title")[0], /基本訊息/);
  const jia = byClass(first.root, "iztro-palace-gz").find((item) =>
    text(item).startsWith("jia")
  );
  assert.ok(jia);
  const selfBefore = contents(second.root, "iztro-star-self-mutagen");
  jia.props.onClick();
  await nextTick();
  assert.deepEqual(contents(first.root, "iztro-star-mutagen-0"), ["sun"]);
  assert.deepEqual(contents(second.root, "iztro-star-mutagen-0"), []);
  assert.deepEqual(
    contents(second.root, "iztro-star-self-mutagen"),
    selfBefore
  );
  assert.deepEqual(astro.getConfig(), settings);
});

test("ESM 产物可无 DOM 渲染，兼容宽度与 class", async () => {
  assert.equal(typeof document, "undefined");
  const html = await renderToString(
    createSSRApp(() => h(VueChart, { ...base, width: 720, class: "custom" }))
  );
  assert.equal((html.match(/class="iztro-palace"/g) ?? []).length, 12);
  assert.match(html, /iztro-astrolabe-theme-default custom/);
  assert.match(html, /style="width:720px;"/);
  assert.match(html, /<svg[^>]*class="iztro-palace-line"/);
});
