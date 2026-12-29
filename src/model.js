import { layouts } from "./layouts.js";
import {
  keys,
  presets,
  topics,
  title,
  dimensions,
  optionValues,
} from "./catalog.js";
import { palette, contrast, dark } from "./colors.js";
export * from "./catalog.js";
export { dark } from "./colors.js";

export function label(type, v, k) {
  if (k === "all") return v.name + " · " + label(type, v, "layout");
  if (k === "layout") return layouts[type][v.layout].name;
  return dimensions[k][1][v[k]];
}
export const values = (type, k) =>
  k === "layout" ? layouts[type].map((_, i) => i) : optionValues(k);
export const signature = (v) => JSON.stringify(keys.map((k) => v[k]));
export const changes = (a, b) => keys.filter((k) => a[k] !== b[k]);
export const colorKeys = ["bg", "accent", "saturation", "harmony", "coverage"];
export function merge(state, source, fields = keys) {
  const v = { ...state.current };
  for (const k of fields) if (!state.locks.includes(k)) v[k] = source[k];
  if (fields === keys && changes(v, state.current).length) {
    v.name = source.name;
    v.family = source.family;
  }
  return v;
}
function options(s) {
  const { field, type, current, locks } = s;
  if (field === "all") {
    const offset = type === 0 ? 0 : 1;
    const items = presets.slice(offset).map((p, i) =>
      merge(s, {
        ...p,
        layout: (i + offset + s.batch * 3) % layouts[type].length,
      }),
    );
    if (offset) items.push(merge(s, presets[0]));
    // Make a nearby alternative from the strongest learned preference. Do not
    // erase earlier decisions just because a new style was explored.
    if (s.round) {
      const near = { ...current };
      const suggestions = learnings(s).filter(
        ({ k, value }) => !locks.includes(k) && current[k] !== value,
      );
      for (const { k, value } of suggestions.slice(0, 2)) near[k] = value;
      if (!changes(current, near).length) {
        const k = ["layout", "art", "accent", "font", "surface", ...keys].find(
          (k) => !locks.includes(k),
        );
        if (k) {
          const allowed = values(type, k);
          near[k] =
            allowed[
              (allowed.indexOf(current[k]) +
                1 +
                (s.batch % (allowed.length - 1))) %
                allowed.length
            ];
        }
      }
      if (changes(current, near).length) items.unshift(near);
    }
    // Fall back to single changes if locks collapse multiple presets.
    if (new Set(items.map(signature)).size <= 4) {
      for (const k of keys.filter((k) => !locks.includes(k))) {
        for (const value of values(type, k))
          items.push({ ...current, [k]: value });
        if (new Set(items.map(signature)).size > 8) break;
      }
    }
    return items;
  }
  return values(type, field).map((value) => ({ ...current, [field]: value }));
}
function affinity(s, v) {
  let score = 0;
  for (const k of changes(s.current, v)) {
    const votes = s.votes[k] || {};
    score += (votes[v[k]] || 0) - (votes[s.current[k]] || 0);
  }
  return score;
}
function distance(a, b) {
  return (
    changes(a, b).length +
    Number(dark(a.bg) !== dark(b.bg)) * 3 +
    Number(a.family !== b.family) * 2
  );
}
function propose(s, field, refresh = false) {
  if (s.locks.includes(field)) field = "all";
  const state = {
    ...s,
    field,
    topic: title(field),
    batch: s.batch + Number(refresh),
  };
  const id = (v) => (field === "all" ? signature(v) : v[field]);
  const recent = s.seen[field] || [];
  const unique = new Map();
  for (const v of options(state))
    if (id(v) !== id(s.current) && !unique.has(id(v))) unique.set(id(v), v);
  const pool = [...unique.values()].map((v, i) => ({
    v,
    i,
    last: recent.lastIndexOf(id(v)),
    score: affinity(s, v),
    diff: distance(s.current, v),
  }));
  const choices = [s.current];
  const usedLayouts = new Set([s.current.layout]);
  for (let slot = 1; slot < 4 && pool.length; slot++) {
    const rank = (p) => {
      if (field !== "all") {
        // Break ties between equally preferred numbers by separating the
        // samples. Recency still wins when the user asks for a new batch.
        if (
          typeof p.v[field] === "number" &&
          !["layout", "saturation"].includes(field)
        ) {
          const nearest = Math.min(
            ...choices.map((v) => Math.abs(p.v[field] - v[field])),
          );
          return p.score + (0.01 * nearest) / (1 + nearest);
        }
        return p.score;
      }
      if (slot === 1 && s.round && p.v.name === s.current.name && p.diff <= 2)
        return 1000;
      if (!s.round && !s.batch && !refresh) return -p.i;
      const variety = usedLayouts.has(p.v.layout) ? -25 : 0;
      return (
        variety +
        (slot === 3
          ? p.diff
          : slot === 2
            ? p.score + p.diff * 0.2
            : p.score - p.diff * 0.2)
      );
    };
    pool.sort((a, b) => a.last - b.last || rank(b) - rank(a) || a.i - b.i);
    const pick = pool.shift().v;
    choices.push(pick);
    usedLayouts.add(pick.layout);
  }
  return {
    ...state,
    choices,
    seen: {
      ...s.seen,
      [field]: recent.concat(choices.slice(1).map(id)).slice(-60),
    },
  };
}
export function start(type = 0) {
  const current = {
    ...presets[0],
    art: ["solid", "photo", "screen", "product", "photo"][type],
  };
  return propose(
    {
      type,
      current,
      round: 0,
      batch: 0,
      cycle: 0,
      seen: {},
      votes: {},
      locks: [],
      visited: [],
    },
    "all",
  );
}
export const jump = (s, k) => propose(s, k, k === s.field);
export function toggleLocks(s, fields) {
  const unlock = fields.every((k) => s.locks.includes(k));
  const locks = unlock
    ? s.locks.filter((k) => !fields.includes(k))
    : [...new Set([...s.locks, ...fields])];
  const updated = { ...s, locks };
  return locks.includes(s.field) ? skip(updated) : propose(updated, s.field);
}
export function skip(s, hidden = []) {
  const fields = topics.filter(
    (k) => !s.locks.includes(k) && !hidden.includes(k),
  );
  const field =
    fields.find((k) => topics.indexOf(k) > topics.indexOf(s.field)) || "all";
  return propose({ ...s, cycle: s.cycle + Number(field === "all") }, field);
}
export function next(s, v, hidden = []) {
  if (!v) return jump(s, s.field);
  const votes = { ...s.votes };
  const visited = new Set(s.visited);
  for (const k of keys) {
    const offered = new Set(s.choices.map((c) => c[k]));
    if (hidden.includes(k) || s.locks.includes(k) || offered.size < 2) continue;
    const counts = { ...votes[k] };
    for (const value of offered)
      counts[value] =
        (counts[value] || 0) * 0.93 +
        (v[k] === value ? (s.field === "all" ? 0.35 : 2) : -0.15);
    votes[k] = counts;
    if (k === s.field) visited.add(k);
  }
  return skip(
    {
      ...s,
      current: merge(s, v),
      round: s.round + 1,
      votes,
      visited: [...visited],
    },
    hidden,
  );
}
export function apply(s, v) {
  const current = merge(s, v);
  const votes = { ...s.votes };
  for (const k of changes(s.current, current)) {
    const weight = s.votes[k]?.[current[k]] || 0;
    votes[k] = { ...votes[k], [current[k]]: weight + 1 };
  }
  return propose({ ...s, current, votes }, s.field);
}
export function learnings(s) {
  return Object.entries(s.votes)
    .map(([k, votes]) => {
      const [best, weight] = Object.entries(votes).sort(
        (a, b) => b[1] - a[1],
      )[0];
      return {
        k,
        weight,
        value: values(s.type, k).find((x) => String(x) === best),
        text: title(k) + " · " + label(s.type, { [k]: best }, k),
      };
    })
    .filter((x) => x.weight > 0)
    .sort((a, b) => b.weight - a.weight);
}
export function describe(v, type = 0) {
  const c = palette(v);
  const fields = (...ks) => ks.map((k) => label(type, v, k)).join(" · ");
  return [
    ["布局", fields("layout"), layouts[type][v.layout].description],
    [
      "视觉",
      fields("art"),
      fields("backdrop", "pattern", "texture", "ornament", "amount"),
    ],
    [
      "色彩",
      fields("bg", "accent"),
      fields("saturation", "harmony", "coverage") +
        "。背景 " +
        c.bg +
        "，正文 " +
        c.ink +
        "，操作 " +
        c.primary +
        "，按钮文字 " +
        c.onPrimary +
        "。正文与背景对比度 " +
        contrast(c.ink, c.bg).toFixed(2) +
        "∶1。",
    ],
    [
      "标题",
      fields("font", "weight", "size"),
      fields("align", "pairing", "hierarchy") +
        "。字宽 " +
        fields("width") +
        "，字距 " +
        fields("tracking") +
        "，行高 " +
        fields("leading") +
        "。",
    ],
    ["空间", fields("depth", "space"), fields("surface", "radius", "light")],
    ["组件", fields("button", "nav"), fields("card", "icon")],
    ["交互", fields("motion"), "支持键盘操作，遵循系统减少动态效果设置。"],
  ];
}
export { tokens, cssVars } from "./tokens.js";
