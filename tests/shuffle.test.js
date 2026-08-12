import { describe, it, expect } from "vitest";
import core from "../public/assets/js/core.js";

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

describe("Fisher–Yates shuffle", () => {
  it("always produces a full permutation (no loss/dupes)", () => {
    for (let trial = 0; trial < 500; trial++) {
      const n = 25;
      const arr = Array.from({ length: n }, (_, i) => i);
      const out = core.fisherYates(arr);
      expect(new Set(out).size).toBe(n);
      expect(out.slice().sort((a, b) => a - b)).toEqual(Array.from({ length: n }, (_, i) => i));
    }
  });

  it("moves every position across many runs (not a no-op)", () => {
    const n = 20, moved = new Set();
    for (let t = 0; t < 300; t++) {
      const out = core.fisherYates(Array.from({ length: n }, (_, i) => i));
      out.forEach((v, i) => { if (v !== i) moved.add(i); });
    }
    expect(moved.size).toBe(n);
  });

  it("is deterministic given a seeded rng", () => {
    const a = core.buildOrder(8, true, mulberry32(42));
    const b = core.buildOrder(8, true, mulberry32(42));
    expect(a).toEqual(b);
  });

  it("shuffle again generally yields a different order than the current one", () => {
    const cards = Array.from({ length: 30 }, (_, i) => ({ id: i }));
    const deck = core.createDeck(cards, { shuffle: false });      // 0..29
    const before = deck.order.slice();
    core.deckReshuffle(deck, mulberry32(7));
    expect(deck.order).not.toEqual(before);
    expect(deck.order.slice().sort((a, b) => a - b)).toEqual(before); // same multiset
  });
});
