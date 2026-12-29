import pageCSS from "./preview.css?raw";
import {
  cssVars,
  tokens,
  describe,
  keys,
  title,
  types,
  label,
  learnings,
} from "./model";
import { samples } from "./content";
import { palette } from "./colors";
export function download(filename, content) {
  const node = document.createElement("a");
  node.href = URL.createObjectURL(
    new Blob([content], {
      type: filename.endsWith(".html")
        ? "text/html;charset=utf-8"
        : "text/plain;charset=utf-8",
    }),
  );
  node.download = filename;
  node.click();
  setTimeout(() => URL.revokeObjectURL(node.href), 5000);
}
export function sources(state, custom) {
  const v = state.current,
    type = state.type,
    t = tokens(v);
  const choices = Object.fromEntries(
    keys.map((k) => [title(k), label(type, v, k)]),
  );
  if (custom.upload) choices["主视觉"] = "自选图片";
  const { brand, title: headline, cta, line } = samples[type];
  const data = {
    brand: custom.brand || brand,
    title: custom.title || headline,
    cta: custom.cta || cta,
    line: custom.line || line,
  };
  const report = describe(v, type);
  if (custom.upload) report[1][1] = "自选图片";
  const colors = palette(v);
  const profile =
    "这版设计以「" +
    v.name +
    "」为起点，采用" +
    choices["页面布局"] +
    "布局。" +
    choices["背景明暗"] +
    "底色搭配" +
    choices["主色"] +
    "，用" +
    choices["标题字体"] +
    "突出标题。采用" +
    choices["主视觉"] +
    "，间距为 " +
    choices["间距"] +
    "，交互节奏" +
    choices["交互动效"] +
    "。";
  const css =
    ":root {\n" +
    Object.entries(cssVars(v))
      .map(([k, val]) => "  " + k + ": " + val + ";")
      .join("\n") +
    "\n}";
  const prompt = [
    "为「" + data.brand + "」设计响应式" + types[type] + "。",
    profile,
    data.title + "。" + data.line + " 主要操作为「" + data.cta + "」。",
    ...report.map(([k, n, d]) => k + "采用" + n + "。" + d),
    ...Object.entries(choices).map(([k, n]) => k + "使用" + n + "。"),
    "桌面端保留主要构图，平板重排为双栏，手机使用单栏与折叠菜单。保持触控目标至少 44px。支持键盘焦点、按压与悬停反馈，并在减少动态效果时关闭动画。",
    css,
  ].join("\n");
  const json = JSON.stringify(
    {
      ...t,
      layout: choices["页面布局"],
      choices,
      content: data,
      style: v.name,
      type: types[type],
      preferences: learnings(state).map((x) => x.text),
    },
    null,
    2,
  );
  const tailwind =
    "@theme {\n" +
    Object.entries({
      "color-brand": colors.primary,
      "color-on-brand": colors.onPrimary,
      "color-canvas": colors.bg,
      "color-ink": colors.ink,
      "color-muted": colors.muted,
      "color-panel": colors.panel,
      "color-secondary": colors.second,
      "color-tertiary": colors.third,
      "font-display": t["heading-font"],
      "font-body": t["body-font"],
      "radius-card": t.radius,
      "spacing-card": t.spacing,
      "ease-page": t["motion-ease"],
    })
      .map(([k, val]) => "  --" + k + ": " + val + ";")
      .join("\n") +
    "\n}\n" +
    css;
  return { report, colors, profile, files: [prompt, css, json, tailwind] };
}
async function resource(path) {
  const r = await fetch(path);
  if (!r.ok) throw Error(path);
  return r;
}
export async function template() {
  const node = document.querySelector(".result .screen").cloneNode(true);
  node.className = "screen playback";
  node.querySelectorAll("[tabindex]").forEach((n) => (n.tabIndex = 0));
  const cache = new Map();
  async function inline(path) {
    if (path.startsWith("data:")) return path;
    if (!cache.has(path))
      cache.set(
        path,
        resource(path)
          .then((r) => r.blob())
          .then(
            (blob) =>
              new Promise((resolve, reject) => {
                const reader = new FileReader();
                reader.onload = () => resolve(reader.result);
                reader.onerror = reject;
                reader.readAsDataURL(blob);
              }),
          ),
      );
    return cache.get(path);
  }
  await Promise.all(
    [...node.querySelectorAll("img")].map(async (img) => {
      img.src = await inline(img.src);
    }),
  );
  let css = pageCSS
    .replace(
      /@container desktop\s*\(width\s*>\s*0px\)/g,
      "@container (width > 900px)",
    )
    .replace(
      /@container tablet\s*\(width\s*>\s*0px\)/g,
      "@container (540px < width <= 900px)",
    )
    .replace(
      /@container phone\s*\(width\s*>\s*0px\)/g,
      "@container (width <= 540px)",
    );
  const urls = [...css.matchAll(/url\(["']?(\/[^"')]+)["']?\)/g)];
  for (const [token, path] of urls)
    css = css.replace(token, 'url("' + (await inline(path)) + '")');
  const credits = await Promise.all(
    ["/fonts/OFL-Noto.txt", "/fonts/OFL-WenKai.txt", "/art/credits.txt"].map(
      (path) => resource(path).then((r) => r.text()),
    ),
  );
  download(
    "mikart.html",
    '<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Mikart</title><style>body{margin:auto;max-width:1440px}.screen :focus-visible{outline:3px solid var(--icon-color);outline-offset:3px}' +
      css +
      "</style></head><body>" +
      node.outerHTML +
      "<!--" +
      credits.join("\n").replaceAll("--", "—") +
      "--></body></html>",
  );
}
