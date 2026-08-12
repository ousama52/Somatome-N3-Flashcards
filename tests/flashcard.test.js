import { describe, it, expect } from "vitest";
import core from "../public/assets/js/core.js";
import { makeFetch, DATASETS } from "./mock-data/fixtures.js";

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const cardsOf = (n) => Array.from({ length: n }, (_, i) => ({ id: "c" + i, week: 1, day: 1 }));

describe("flashcard deck: creation & merge", () => {
  it("creates a deck whose order is a permutation of all cards", () => {
    const deck = core.createDeck(cardsOf(12), { rng: mulberry32(3) });
    expect(deck.order).toHaveLength(12);
    expect(deck.order.slice().sort((a, b) => a - b)).toEqual(Array.from({ length: 12 }, (_, i) => i));
    expect(deck.pos).toBe(0);
    expect(deck.complete).toBe(false);
  });

  it("shuffles by default when no options are given", () => {
    const deck = core.createDeck(cardsOf(5));   // no opts -> shuffle with Math.random
    expect(deck.order).toHaveLength(5);
    expect(deck.order.slice().sort((a, b) => a - b)).toEqual([0, 1, 2, 3, 4]);
    expect(deck.complete).toBe(false);
  });

  it("progress is zero for an empty deck", () => {
    const deck = core.createDeck([], { shuffle: false });
    expect(core.deckProgress(deck)).toEqual({ n: 0, total: 0, pct: 0 });
  });

  it("merges multiple lessons in book order (unshuffled)", async () => {
    const loader = core.createLoader(makeFetch(), DATASETS);
    const merged = []
      .concat(await loader.loadLessonCards("goi", "week01_day01.json"))
      .concat(await loader.loadLessonCards("goi", "week01_day02.json"))
      .concat(await loader.loadLessonCards("goi", "week02_day01.json"));
    const deck = core.createDeck(merged, { shuffle: false });
    expect(deck.cards.map(c => c.id)).toEqual([
      "goi_w01_d01_001", "goi_w01_d01_002", "goi_w01_d02_001", "goi_w02_d01_001"
    ]);
  });
});

describe("flashcard deck: navigation & progress", () => {
  it("current() returns the card at the current order position", () => {
    const deck = core.createDeck(cardsOf(3), { shuffle: false });
    expect(core.deckCurrent(deck).id).toBe("c0");
    core.deckNext(deck);
    expect(core.deckCurrent(deck).id).toBe("c1");
  });

  it("Next advances and Previous goes back", () => {
    const deck = core.createDeck(cardsOf(3), { shuffle: false });
    expect(core.deckProgress(deck)).toEqual({ n: 1, total: 3, pct: 33 });
    core.deckNext(deck);
    expect(deck.pos).toBe(1);
    expect(core.deckProgress(deck).n).toBe(2);
    core.deckPrev(deck);
    expect(deck.pos).toBe(0);
  });

  it("Previous at the first card is a no-op", () => {
    const deck = core.createDeck(cardsOf(3), { shuffle: false });
    core.deckPrev(deck);
    expect(deck.pos).toBe(0);
  });

  it("detects end of deck (Next on last card completes it)", () => {
    const deck = core.createDeck(cardsOf(2), { shuffle: false });
    core.deckNext(deck);               // -> last card
    expect(deck.complete).toBe(false);
    core.deckNext(deck);               // -> complete
    expect(deck.complete).toBe(true);
  });

  it("stepping back from the complete state returns to the last card", () => {
    const deck = core.createDeck(cardsOf(2), { shuffle: false });
    core.deckNext(deck); core.deckNext(deck);
    expect(deck.complete).toBe(true);
    core.deckPrev(deck);
    expect(deck.complete).toBe(false);
    expect(deck.pos).toBe(1);
  });

  it("progress is 100% and clamps n at the end", () => {
    const deck = core.createDeck(cardsOf(4), { shuffle: false });
    deck.pos = 3;
    expect(core.deckProgress(deck)).toEqual({ n: 4, total: 4, pct: 100 });
    core.deckNext(deck); // complete; n must not exceed total
    expect(core.deckProgress(deck).n).toBe(4);
  });
});

describe("flashcard deck: restart & shuffle again", () => {
  it("Restart preserves the current order but returns to card 1", () => {
    const deck = core.createDeck(cardsOf(6), { rng: mulberry32(9) });
    const order = deck.order.slice();
    core.deckNext(deck); core.deckNext(deck);
    core.deckRestart(deck);
    expect(deck.order).toEqual(order);   // order unchanged
    expect(deck.pos).toBe(0);
    expect(deck.complete).toBe(false);
  });

  it("Shuffle Again reshuffles (order changes, same cards) and resets position", () => {
    const deck = core.createDeck(cardsOf(20), { shuffle: false });
    const before = deck.order.slice();
    deck.pos = 5;
    core.deckReshuffle(deck, mulberry32(11));
    expect(deck.order).not.toEqual(before);
    expect(deck.order.slice().sort((a, b) => a - b)).toEqual(before);
    expect(deck.pos).toBe(0);
  });
});

describe("Goi front/back logic", () => {
  it("uses the sentence + sentence_reading on the front when a sentence exists", () => {
    const raw = { id: "goi_w01_d01_002", kanji: "突然", reading: "とつぜん",
      english: "suddenly", burmese: "ရုတ်တရက်",
      sentence: "突然雨が降った。", sentence_reading: "とつぜんあめがふった。",
      sentence_english: "It suddenly rained.", sentence_burmese: "ရုတ်တရက် မိုးရွာသည်။" };
    const c = core.normalizeCard("goi", 1, 1, "s", raw);
    expect(c.hasSentence).toBe(true);
    expect(c.frontJapanese).toBe("突然雨が降った。");
    expect(c.frontReading).toBe("とつぜんあめがふった。");
    expect(c.backEnglish).toBe("suddenly");
    expect(c.backSentenceEnglish).toBe("It suddenly rained.");
    expect(c.backBurmese).toBe("ရုတ်တရက်");
    expect(c.backSentenceBurmese).toBe("ရုတ်တရက် မိုးရွာသည်။");
  });

  it("uses kanji + reading on the front when there is no sentence", () => {
    const raw = { id: "goi_w01_d01_001", kanji: "冷蔵庫", reading: "れいぞうこ", english: "refrigerator", burmese: "ရေခဲသေတ္တာ", sentence: "" };
    const c = core.normalizeCard("goi", 1, 1, "s", raw);
    expect(c.hasSentence).toBe(false);
    expect(c.frontJapanese).toBe("冷蔵庫");
    expect(c.frontReading).toBe("れいぞうこ");
    expect(c.backEnglish).toBe("refrigerator");
    expect(c.backBurmese).toBe("ရေခဲသေတ္တာ");
  });

  it("treats a whitespace-only sentence as no sentence", () => {
    const c = core.normalizeCard("goi", 1, 1, "s", { id: "x", kanji: "水", reading: "みず", english: "water", sentence: "   " });
    expect(c.hasSentence).toBe(false);
    expect(c.frontJapanese).toBe("水");
  });
});

describe("Kanji front/back logic", () => {
  it("front is the kanji; back is reading + english", () => {
    const c = core.normalizeCard("kanji", 1, 1, "駐車場", { id: "kanji_w01_d01_001", kanji: "駐車", reading: "ちゅうしゃ", english: "parking" });
    expect(c.frontJapanese).toBe("駐車");
    expect(c.frontReading).toBe("");
    expect(c.backReading).toBe("ちゅうしゃ");
    expect(c.backEnglish).toBe("parking");
  });

  it("maps the burmese field onto the back when present (v2.4 data)", () => {
    const c = core.normalizeCard("kanji", 1, 1, "駐車場", { id: "kanji_w01_d01_001", kanji: "駐車", reading: "ちゅうしゃ", english: "park", burmese: "ကားရပ်နားခြင်း" });
    expect(c.backBurmese).toBe("ကားရပ်နားခြင်း");
  });
});

describe("normalize: missing-field fallbacks", () => {
  it("kanji card with missing reading/english falls back to empty strings", () => {
    const c = core.normalizeCard("kanji", 1, 1, null, { id: "kanji_w01_d01_003" });
    expect(c).toMatchObject({ frontJapanese: "", backReading: "", backEnglish: "", section: "" });
  });
  it("goi no-sentence card with missing fields falls back to empty strings", () => {
    const c = core.normalizeCard("goi", 1, 1, "", { id: "goi_w01_d01_009" });
    expect(c.hasSentence).toBe(false);
    expect(c).toMatchObject({ frontJapanese: "", frontReading: "", backEnglish: "", backBurmese: "" });
  });
  it("goi sentence card with missing sub-fields falls back to empty strings", () => {
    const c = core.normalizeCard("goi", 1, 1, "s", { id: "goi_w01_d01_010", sentence: "テスト。" });
    expect(c.hasSentence).toBe(true);
    expect(c.frontJapanese).toBe("テスト。");
    expect(c).toMatchObject({ frontReading: "", backEnglish: "", backBurmese: "", backSentenceEnglish: "", backSentenceBurmese: "" });
  });
});
