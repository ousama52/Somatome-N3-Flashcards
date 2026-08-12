import { describe, it, expect } from "vitest";
import core from "../public/assets/js/core.js";

const card = core.normalizeCard("goi", 1, 1, "s", {
  id: "goi_w01_d01_002",
  kanji: "突然", reading: "とつぜん",
  book_english: "", english: "suddenly", burmese: "ရုတ်တရက်",
  part_of_speech: "adverb",
  sentence: "突然雨が降った。", sentence_reading: "とつぜんあめがふった。",
  sentence_english: "It suddenly rained.", sentence_burmese: "ရုတ်တရက် မိုးရွာသည်။"
});

describe("search: field coverage", () => {
  it("matches Japanese (kanji / reading / sentence)", () => {
    expect(core.matchesSearch(card, "突然")).toBe(true);
    expect(core.matchesSearch(card, "とつぜん")).toBe(true);
    expect(core.matchesSearch(card, "雨")).toBe(true);
  });
  it("matches English", () => {
    expect(core.matchesSearch(card, "suddenly")).toBe(true);
    expect(core.matchesSearch(card, "rained")).toBe(true);
  });
  it("matches Burmese", () => {
    expect(core.matchesSearch(card, "ရုတ်တရက်")).toBe(true);
  });
});

describe("search: matching behaviour", () => {
  it("is partial (substring)", () => {
    expect(core.matchesSearch(card, "sudden")).toBe(true);
  });
  it("is case-insensitive for latin text", () => {
    expect(core.matchesSearch(card, "SUDDENLY")).toBe(true);
    expect(core.matchesSearch(card, "Suddenly")).toBe(true);
  });
  it("empty query matches (no filter)", () => {
    expect(core.matchesSearch(card, "")).toBe(true);
  });
  it("returns false when nothing matches", () => {
    expect(core.matchesSearch(card, "zzzznope")).toBe(false);
  });
  it("works when given a raw record (no originalData wrapper)", () => {
    expect(core.matchesSearch({ english: "meeting" }, "meet")).toBe(true);
  });
  it("skips empty fields without error", () => {
    const sparse = core.normalizeCard("goi", 1, 1, "s", { id: "goi_w01_d01_003", kanji: "水", reading: "みず", english: "water", sentence: "" });
    expect(core.matchesSearch(sparse, "water")).toBe(true);
    expect(core.matchesSearch(sparse, "x")).toBe(false);
  });
});
