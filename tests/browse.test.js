import { describe, it, expect } from "vitest";
import core from "../public/assets/js/core.js";
import { makeFetch, DATASETS } from "./mock-data/fixtures.js";

async function loadAll(loader, ds, files) {
  const out = [];
  for (const f of files) out.push(...await loader.loadLessonCards(ds, f));
  return out;
}

describe("browse: book order & multiple lessons", () => {
  it("keeps cards in book order across multiple lessons", async () => {
    const loader = core.createLoader(makeFetch(), DATASETS);
    const cards = await loadAll(loader, "goi", ["week01_day01.json", "week01_day02.json", "week02_day01.json"]);
    const groups = core.groupByLesson(cards);
    expect(groups.map(g => g.week + "-" + g.day)).toEqual(["1-1", "1-2", "2-1"]);
    expect(groups[0].cards.map(c => c.id)).toEqual(["goi_w01_d01_001", "goi_w01_d01_002"]);
  });
});

describe("browse: Goi non-empty field display", () => {
  it("hides empty fields and keeps book field order", async () => {
    const loader = core.createLoader(makeFetch(), DATASETS);
    const [fridge, totsuzen] = await loader.loadLessonCards("goi", "week01_day01.json");

    // 冷蔵庫: no book_english, no sentence -> those fields hidden
    const f1 = core.visibleGoiFields(fridge.originalData).map(f => f.prop);
    expect(f1).toEqual(["kanji", "reading", "english", "burmese", "part_of_speech"]);
    expect(f1).not.toContain("book_english");
    expect(f1).not.toContain("sentence");

    // 突然: has sentence fields -> those appear, in order
    const f2 = core.visibleGoiFields(totsuzen.originalData).map(f => f.prop);
    expect(f2).toEqual([
      "kanji", "reading", "english", "burmese", "part_of_speech",
      "sentence", "sentence_reading", "sentence_english", "sentence_burmese"
    ]);
  });

  it("carries the field value and render flags through", async () => {
    const loader = core.createLoader(makeFetch(), DATASETS);
    const [, totsuzen] = await loader.loadLessonCards("goi", "week01_day01.json");
    const fields = core.visibleGoiFields(totsuzen.originalData);
    const jp = fields.find(f => f.prop === "kanji");
    expect(jp.big).toBe(true);
    expect(jp.value).toBe("突然");
  });

  it("book_english appears when present", async () => {
    const loader = core.createLoader(makeFetch(), DATASETS);
    const [microwave] = await loader.loadLessonCards("goi", "week01_day02.json");
    const props = core.visibleGoiFields(microwave.originalData).map(f => f.prop);
    expect(props).toContain("book_english");
  });
});
