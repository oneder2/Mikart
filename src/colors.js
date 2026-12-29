const rgb = (hex) =>
  hex
    .slice(1)
    .match(/../g)
    .map((x) => parseInt(x, 16));
const hex = (channels) =>
  "#" +
  channels.map((n) => Math.round(n).toString(16).padStart(2, "0")).join("");
export function mix(a, b, t) {
  const end = rgb(b);
  return hex(rgb(a).map((x, i) => x + (end[i] - x) * t));
}
function luminance(color) {
  const [r, g, b] = rgb(color)
    .map((n) => n / 255)
    .map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
export function contrast(a, b) {
  const x = luminance(a),
    y = luminance(b);
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
}
const white = "#ffffff",
  black = "#000000";
export const dark = (bg) => contrast(bg, white) > contrast(bg, black);
function ensure(color, backgrounds, min) {
  const target = dark(backgrounds[0]) ? white : black;
  for (let i = 0; i <= 100; i++) {
    const tone = i === 0 ? color : mix(color, target, i / 100);
    if (backgrounds.every((bg) => contrast(tone, bg) >= min)) return tone;
  }
  return target;
}
function tint(seed, degrees, strength) {
  const values = rgb(seed).map((n) => n / 255);
  const hi = Math.max(...values),
    lo = Math.min(...values),
    d = hi - lo;
  const [r, g, b] = values;
  const h =
    d === 0
      ? 0
      : hi === r
        ? (g - b) / d
        : hi === g
          ? 2 + (b - r) / d
          : 4 + (r - g) / d;
  const hue = ((h * 60 + degrees + 720) % 360) / 30;
  const light = (hi + lo) / 2;
  const amount =
    strength === "original" ? d / 2 : strength * Math.min(light, 1 - light);
  return hex(
    [0, 8, 4].map((n) => {
      const k = (n + hue) % 12;
      return 255 * (light - amount * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
    }),
  );
}
export const backgrounds = {
  "#ffffff": "纯白",
  "#fff9ee": "暖白",
  "#f1f3f6": "浅灰",
  "#f5ebd5": "亚麻",
  "#e0f4ff": "冰蓝",
  "#fff1f8": "浅樱",
  "#fff199": "柠黄",
  "#d5f9e8": "薄荷",
  "#262626": "深灰",
  "#000000": "纯黑",
  "#101427": "深蓝",
  "#10241f": "松墨",
  "#281930": "暗紫",
  "#3d211b": "栗棕",
};
export const accents = {
  "#265ffe": "电光蓝",
  "#829ab1": "雾霾蓝",
  "#15233b": "海军蓝",
  "#a7d8ff": "天空蓝",
  "#635bff": "科技蓝",
  "#d33526": "朱红",
  "#18825e": "森林绿",
  "#ed9121": "琥珀",
  "#af9bff": "薰衣草",
  "#aa3d1b": "赤陶",
  "#ed4352": "西瓜红",
  "#45e2ad": "薄荷绿",
  "#00677b": "孔雀蓝",
  "#da2810": "信号红",
  "#ac1977": "玫红",
  "#bb9556": "香槟金",
  "#805847": "可可",
  "#553cff": "靛紫",
  "#ecff33": "荧光黄",
  "#1f2638": "墨蓝",
  "#ff79c2": "桃粉",
  "#96d6ff": "冰晶蓝",
  "#f7d772": "麦黄",
  "#db592a": "柿橙",
};
export const saturations = {
  original: "原色",
  0: "黑白",
  0.22: "低饱和",
  0.5: "柔和",
  0.8: "鲜明",
  1: "荧光",
};
export const harmonies = {
  mono: "单色",
  near: "邻近色",
  opposite: "互补色",
  triad: "三色",
  ink: "黑白加主色",
  many: "多彩",
};
export const coverages = {
  10: "克制",
  30: "平衡",
  50: "鲜明",
  60: "主导",
  90: "沉浸",
};
// Source colors remain independent of generated, contrast-corrected semantic roles.
export function palette(v) {
  const base = v.saturation === 0 ? tint(v.bg, 0, 0) : v.bg;
  const shift = (degree) => tint(v.accent, degree, v.saturation);
  const seed = shift(0);
  const bg = mix(
    base,
    seed,
    { 10: 0, 30: 0.025, 50: 0.08, 60: 0.14, 90: 0.25 }[v.coverage],
  );
  const end = dark(bg) ? white : black;
  const panel = mix(bg, seed, 0.055);
  const grounds = [bg, panel];
  const ink = ensure(mix(end, seed, 0.14), grounds, 7);
  const muted = ensure(mix(ink, bg, 0.29), grounds, 4.7);
  const primary = ensure(seed, grounds, 3.15);
  const actionText = dark(primary) ? white : black;
  const hues = {
    mono: [0, 0],
    near: [35, -35],
    opposite: [180, 0],
    triad: [120, 240],
    many: [85, 205],
  };
  const [second, third] =
    v.harmony === "ink"
      ? [ink, muted]
      : hues[v.harmony].map((angle, i) =>
          ensure(
            angle ? shift(angle) : mix(primary, ink, i ? 0.67 : 0.32),
            grounds,
            3.15,
          ),
        );
  return {
    bg,
    ink,
    muted,
    panel,
    primary,
    onPrimary: actionText,
    icon: ensure(seed, grounds, 4.6),
    second,
    third,
    chart: [primary, second, third],
  };
}
