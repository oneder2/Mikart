// Short prompts point at the part that is worth comparing.
export const prompts = {
  all: "点选喜欢的一版，下一轮会保留它。",
  layout: "看标题、主图和内容如何分区。",
  art: "比较第一眼看到的图像。",
  bg: "留意页面底色的冷暖和明暗。",
  accent: "看按钮和图标，挑选强调色。",
  saturation: "比较颜色的鲜艳程度。",
  harmony: "看主色和辅助色如何搭配。",
  coverage: "比较颜色铺开的面积。",
  font: "看标题的笔画和气质。",
  weight: "看标题笔画的粗细。",
  size: "比较标题占据的空间。",
  width: "看同一行字是紧窄还是舒展。",
  tracking: "留意标题里字与字的距离。",
  leading: "比较标题上下留出的空间。",
  align: "看标题、说明和按钮如何对齐。",
  hierarchy: "比较标题与正文的大小反差。",
  pairing: "看标题和正文的字体搭配。",
  space: "留意卡片内外的空白。",
  surface: "看卡片表面的阴影和透光感。",
  radius: "看按钮和卡片的边角有多圆。",
  button: "比较主按钮的形状和边框。",
  nav: "看导航放在哪里，怎样排列。",
  card: "比较内容块的边界和层次。",
  icon: "看图标的线条和填充方式。",
  backdrop: "留意底色是平铺还是渐变。",
  pattern: "看背景上重复的图形。",
  texture: "放大看看背景的细微质感。",
  ornament: "看主图周围的点缀。",
  amount: "比较装饰的多少和深浅。",
  light: "看主图周围的光和影。",
  depth: "比较主图的角度和前后层次。",
  motion: "放大后可重播，比较节奏。",
};

export const nudges = {
  shuffle: [
    "想换个思路？",
    "换一批只换当前选项。试试从风格库选一个新起点。",
    "浏览风格库",
    "styles",
  ],
  undo: [
    "想把两版放在一起看？",
    "从历史中选一版，和当前方案并排对比。",
    "查看历史",
    "history",
  ],
  skip: [
    "只调整你在意的部分",
    "点选一个维度直接比较，喜欢的部分可以锁定。",
    "选择调整项",
    "adjust",
  ],
  stay: [
    "喜欢现在这版？",
    "随时可以查看设计规范，之后还能回来继续调整。",
    "查看方案",
    "result",
  ],
  compare: [
    "差别有点小？",
    "放大后用左右箭头切换，点「差异」查看改动。",
    "放大对比",
    "zoom",
  ],
};
const limits = { shuffle: 3, skip: 4, stay: 4, compare: 3 };
export function observe(events, action, now) {
  const recent = events
    .filter((e) => now - e.time < 45000)
    .concat({ action, time: now })
    .slice(-8);
  const count = limits[action];
  let hint = null;
  if (
    count &&
    recent.length >= count &&
    recent.slice(-count).every((e) => e.action === action)
  )
    hint = action;
  if (
    action === "undo" &&
    recent
      .slice(-4)
      .map((e) => e.action)
      .join(",") === "choose,undo,choose,undo"
  )
    hint = "undo";
  return { recent, hint };
}
