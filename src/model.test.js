import { test } from "node:test";
import assert from "node:assert/strict";
import {
  start,
  next,
  types,
  topics,
  keys,
  changes,
  signature,
  toggleLocks,
  apply,
  jump,
  skip,
  values,
  presets,
  learnings,
  merge,
  tokens,
  colorKeys,
} from "./model.js";
import { contrast, palette } from "./colors.js";
import { layouts } from "./layouts.js";
test("Each website completes all three stages. Every local choice changes just the named input", () => {
  for (const type of types.keys()) {
    let s = start(type);
    assert.equal(s.field, "all");
    for (const field of topics) {
      assert.equal(s.field, field);
      assert.equal(new Set(s.choices.map(signature)).size, 4);
      assert.equal(s.current, s.choices[0]);
      if (field !== "all")
        for (const v of s.choices.slice(1))
          assert.deepEqual(changes(v, s.current), [field]);
      const shuffled = next(s, null);
      assert.equal(shuffled.field, field);
      assert.equal(shuffled.current, s.current);
      assert.notDeepEqual(shuffled.choices, s.choices);
      assert.equal(shuffled.round, s.round);
      const pick = s.choices[1];
      s = next(s, pick);
      assert.deepEqual(s.current, pick);
    }
    assert.equal(s.cycle, 1);
    assert.equal(s.field, "all");
    assert.equal(s.visited.length, keys.length);
  }
});
test("Locks survive restarts of exploration, new batches, direct application and combinations", () => {
  let s = toggleLocks(start(), ["layout", ...colorKeys]);
  const original = s.current;
  for (let i = 0; i < 100; i++) {
    for (const v of s.choices)
      for (const k of s.locks) assert.equal(v[k], original[k]);
    assert(!s.locks.includes(s.field));
    s =
      i % 6 === 0
        ? jump(s, "all")
        : i % 3 === 0
          ? apply(s, presets[i % presets.length])
          : next(s, s.choices[2]);
  }
  const mixed = merge(s, presets[2], ["font", "bg"]);
  assert.equal(mixed.bg, original.bg);
  assert.equal(mixed.font, presets[2].font);
  for (const k of keys) {
    const single = toggleLocks(
      start(),
      keys.filter((x) => x !== k),
    );
    assert.equal(new Set(single.choices.map(signature)).size, 4, k);
    assert.equal(toggleLocks(single, [k]).choices.length, 1);
  }
});
test("Skipping does not vote. Direct choices outweigh weak evidence from a preset", () => {
  const base = jump(start(), "font");
  assert.deepEqual(skip(base).votes, {});
  const s = next(base, base.choices[1]);
  assert.equal(learnings(s)[0].k, "font");
  assert.equal(learnings(s)[0].weight, 2);
});
test("All styles and values have matching tokens, labels and layouts", () => {
  for (const p of presets) {
    for (const k of keys)
      assert(values(0, k).includes(p[k]), p.name + k + p[k]);
    for (const x of Object.values(tokens(p))) assert.notEqual(x, undefined);
  }
  for (const group of layouts)
    assert.equal(new Set(group.map((l) => l.kind)).size, group.length);
});
test("Accessible foregrounds and controls across the source color library", () => {
  for (const bg of values(0, "bg"))
    for (const accent of values(0, "accent"))
      for (const saturation of values(0, "saturation"))
        for (const coverage of values(0, "coverage")) {
          const p = palette({
            ...presets[0],
            bg,
            accent,
            saturation,
            coverage,
          });
          for (const base of [p.bg, p.panel]) {
            for (const text of [p.ink, p.muted, p.icon])
              assert(contrast(text, base) >= 4.5);
            for (const graphic of p.chart) assert(contrast(graphic, base) >= 3);
          }
          assert(contrast(p.primary, p.onPrimary) >= 4.5);
        }
});
test("A new direction includes a nearby alternative based on previous votes", () => {
  let s = jump(start(), "font");
  const liked = s.choices[1];
  s = next(s, liked);
  const restored = apply(s, { ...s.current, font: "sans" });
  const result = jump(restored, "all");
  assert.equal(result.choices[1].font, liked.font);
  assert.deepEqual(changes(result.current, result.choices[1]), ["font"]);
  assert(changes(result.current, result.choices[3]).length > 4);
});
test("An uploaded image can skip art without skipping color or voting on hidden art", () => {
  const s = start(2);
  const chosen = next(s, s.current, ["art"]);
  assert.equal(chosen.field, "layout");
  assert(!chosen.votes.art);
  assert.equal(next(chosen, chosen.current, ["art"]).field, "bg");
});
test("A batch on a dimension with five options introduces at least one unseen value", () => {
  for (const k of keys) {
    const s = jump(start(), k);
    const batch = next(s, null);
    assert(
      batch.choices.some((v) => !s.choices.some((c) => c[k] === v[k])),
      k,
    );
  }
});
