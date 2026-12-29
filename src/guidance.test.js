import { test } from "node:test";
import assert from "node:assert/strict";
import { prompts, observe } from "./guidance.js";
import { topics, start, jump, next } from "./model.js";

test("Each design topic provides a concise comparison prompt", () => {
  for (const key of topics)
    assert(prompts[key]?.length > 0 && prompts[key].length <= 22, key);
});
test("Suggestions require a short, consecutive pattern, never a single action or an idle gap", () => {
  function detect(list, interval = 1000) {
    let recent = [],
      hint;
    return list.map((a, i) => {
      ({ recent, hint } = observe(recent, a, interval * i));
      return hint;
    });
  }
  assert.deepEqual(detect(["choose", "undo", "choose", "undo"]), [
    null,
    null,
    null,
    "undo",
  ]);
  for (const [name, n] of [
    ["skip", 4],
    ["shuffle", 3],
    ["compare", 3],
    ["stay", 4],
  ]) {
    const actions = Array(n).fill(name);
    assert.deepEqual(detect(actions), [...Array(n - 1).fill(null), name]);
    assert(!detect(actions, 23000).some(Boolean));
    assert(!detect([name, "save", ...actions.slice(1)]).some(Boolean));
  }
  assert(
    !detect([
      "choose",
      "choose",
      "choose",
      "choose",
      "compare",
      "skip",
      "shuffle",
    ]).some(Boolean),
  );
});
test("First detail comparison spans the range and reshuffling exposes finer values", () => {
  for (const key of ["radius", "space", "size", "tracking", "weight"]) {
    const initial = jump(start(), key);
    const choices = initial.choices.map((v) => v[key]);
    assert(
      Math.min(...choices) < initial.current[key] &&
        Math.max(...choices) > initial.current[key],
    );
    const more = next(initial, null);
    assert(more.choices.some((v) => !choices.includes(v[key])));
  }
});
