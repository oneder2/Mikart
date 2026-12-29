import { palette, mix } from "./colors.js";
import { fonts, motions, keys } from "./catalog.js";
export function tokens(v) {
  const { bg, ink, muted, panel, primary, onPrimary, icon, second, third } =
    palette(v);
  const [, ms, easing, hover, enter] = motions[v.motion];
  const heading = fonts[v.font][1];
  const body =
    v.pairing === "same"
      ? heading
      : v.pairing === "bilingual"
        ? "Georgia, " + fonts.sans[1]
        : fonts[v.pairing][1];
  const shadow = {
    flat: "none",
    soft: "0 .45cqw 1.35cqw " + ink + "17",
    glass: "0 .45cqw 2cqw " + ink + "14",
    hard: ".4cqw .4cqw 0 " + ink,
    clay:
      "inset .4cqw .6cqw 1cqw #ffffff9c,inset -.6cqw -.8cqw 1.2cqw " +
      primary +
      "44,0 .6cqw 1cqw " +
      primary +
      "30",
    inset:
      "inset .42cqw .42cqw .77cqw " +
      ink +
      "2a,inset -.45cqw -.45cqw 1cqw #ffffffa0",
  };
  return {
    ...Object.fromEntries(keys.map((k) => ["choice-" + k, v[k]])),
    "layout-index": v.layout,
    background: bg,
    foreground: ink,
    muted,
    panel,
    primary,
    "gradient-end": onPrimary === "#ffffff" ? "#000000" : "#ffffff",
    "on-primary": onPrimary,
    "icon-color": icon,
    secondary: second,
    tertiary: third,
    wash: mix(bg, primary, 0.11),
    rule: mix(bg, ink, 0.19),
    "chart-1": primary,
    "chart-2": second,
    "chart-3": third,
    border:
      v.surface === "hard"
        ? "2px solid " + ink
        : v.surface === "glass"
          ? "1px solid #ffffff88"
          : "1px solid transparent",
    shadow: shadow[v.surface],
    blur: v.surface === "glass" ? "blur(14px)" : "none",
    radius: v.radius + "px",
    spacing: v.space + "px",
    "radius-scale": v.radius,
    "spacing-scale": v.space,
    "heading-font": heading,
    "body-font": body,
    "heading-weight": v.weight,
    "heading-size": v.size + "cqw",
    "heading-track": v.tracking + "em",
    "heading-line": v.leading,
    "heading-scale": v.width / 100,
    "body-size":
      { subtle: 2.25, normal: 1.92, strong: 1.73, bold: 1.57, display: 1.44 }[
        v.hierarchy
      ] + "cqw",
    "motion-duration": ms + "ms",
    "motion-ease": easing,
    "motion-hover": hover,
    "motion-enter": enter,
    "motion-active": ms ? "scale(.95)" : "none",
    "motion-page": ms ? "mika-in " + ms + "ms " + easing + " both" : "none",
    "motion-reduced": "none",
  };
}
export const cssVars = (v) =>
  Object.fromEntries(Object.entries(tokens(v)).map(([k, x]) => ["--" + k, x]));
