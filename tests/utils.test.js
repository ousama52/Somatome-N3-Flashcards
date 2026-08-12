import { describe, it, expect } from "vitest";
import core from "../public/assets/js/core.js";

describe("utils: parseId / datasetOf", () => {
  it("parses a well-formed id into dataset/week/day/seq", () => {
    expect(core.parseId("goi_w03_d02_014")).toEqual({ dataset: "goi", week: 3, day: 2, seq: 14 });
    expect(core.parseId("kanji_w01_d05_007")).toEqual({ dataset: "kanji", week: 1, day: 5, seq: 7 });
  });
  it("returns null for malformed ids", () => {
    expect(core.parseId("nope")).toBeNull();
    expect(core.parseId("goi_w1_d1")).toBeNull();
    expect(core.parseId("")).toBeNull();
  });
  it("derives dataset from the id prefix", () => {
    expect(core.datasetOf("kanji_w01_d01_001")).toBe("kanji");
    expect(core.datasetOf("goi_w01_d01_001")).toBe("goi");
    expect(core.datasetOf("weird_x")).toBe("goi"); // default bucket
  });
});

describe("utils: sortIndex", () => {
  it("sorts weeks and days ascending, non-destructively producing arrays", () => {
    const src = { weeks: [
      { week: 2, days: [{ day: 1 }] },
      { week: 1, days: [{ day: 3 }, { day: 1 }, { day: 2 }] }
    ]};
    const out = core.sortIndex(src);
    expect(out.weeks.map(w => w.week)).toEqual([1, 2]);
    expect(out.weeks[0].days.map(d => d.day)).toEqual([1, 2, 3]);
  });
  it("handles empty / missing input", () => {
    expect(core.sortIndex({}).weeks).toEqual([]);
    expect(core.sortIndex(null).weeks).toEqual([]);
    expect(core.sortIndex({ weeks: [{ week: 1 }] }).weeks[0].days).toEqual([]);
  });
});

describe("utils: groupByLesson", () => {
  it("groups by week|day preserving first-seen order", () => {
    const cards = [
      { week: 1, day: 1, id: "a" },
      { week: 1, day: 1, id: "b" },
      { week: 2, day: 1, id: "c" },
      { week: 1, day: 2, id: "d" }
    ];
    const groups = core.groupByLesson(cards);
    expect(groups.map(g => g.week + "-" + g.day)).toEqual(["1-1", "2-1", "1-2"]);
    expect(groups[0].cards.map(c => c.id)).toEqual(["a", "b"]);
  });
  it("returns [] for no cards", () => {
    expect(core.groupByLesson([])).toEqual([]);
  });
});

describe("utils: buildOrder", () => {
  it("returns identity order when not shuffling", () => {
    expect(core.buildOrder(4, false)).toEqual([0, 1, 2, 3]);
  });
  it("returns a permutation when shuffling", () => {
    const o = core.buildOrder(10, true, mulberry32(1));
    expect(o.slice().sort((a, b) => a - b)).toEqual([0,1,2,3,4,5,6,7,8,9]);
  });
});

// Small seeded PRNG for deterministic shuffle tests.
function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
