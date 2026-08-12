import { describe, it, expect } from "vitest";
import core from "../public/assets/js/core.js";
import { makeFetch, DATASETS } from "./mock-data/fixtures.js";

describe("data loader", () => {
  it("loads and sorts index.json", async () => {
    const loader = core.createLoader(makeFetch(), DATASETS);
    const idx = await loader.loadIndex("goi");
    expect(idx.weeks.map(w => w.week)).toEqual([1, 2]);          // was [2,1] in the mock
    expect(idx.weeks[0].days.map(d => d.day)).toEqual([1, 2]);   // was [2,1]
  });

  it("loads lesson JSON and normalizes cards", async () => {
    const loader = core.createLoader(makeFetch(), DATASETS);
    const cards = await loader.loadLessonCards("goi", "week01_day01.json");
    expect(cards).toHaveLength(2);
    expect(cards[0]).toMatchObject({ id: "goi_w01_d01_001", dataset: "goi", week: 1, day: 1, section: "絵をみておぼえましょう" });
    expect(cards[0].frontJapanese).toBe("冷蔵庫");
  });

  it("caches lesson files (no duplicate fetch)", async () => {
    const fetchJSON = makeFetch();
    const loader = core.createLoader(fetchJSON, DATASETS);
    await loader.loadLessonCards("goi", "week01_day01.json");
    await loader.loadLessonCards("goi", "week01_day01.json");
    const hits = fetchJSON.calls.filter(p => p === "goi/week01_day01.json");
    expect(hits).toHaveLength(1);
  });

  it("rejects on a missing file", async () => {
    const loader = core.createLoader(makeFetch(), DATASETS);
    await expect(loader.loadLessonCards("goi", "week09_day09.json")).rejects.toThrow(/404/);
  });

  it("rejects on invalid JSON", async () => {
    const loader = core.createLoader(makeFetch(), DATASETS);
    await expect(loader.loadLessonCards("goi", "broken.json")).rejects.toThrow(SyntaxError);
  });

  it("loads a kanji lesson with the kanji card shape", async () => {
    const loader = core.createLoader(makeFetch(), DATASETS);
    const cards = await loader.loadLessonCards("kanji", "week01_day01.json");
    expect(cards).toHaveLength(2);
    expect(cards[0].frontJapanese).toBe("駐車");
    expect(cards[0].backReading).toBe("ちゅうしゃ");
  });

  it("defaults to the production DATASETS dirs when none are supplied", async () => {
    const calls = [];
    const fetchJSON = (p) => { calls.push(p); return p === "data/goi/index.json" ? Promise.resolve({ weeks: [] }) : Promise.reject(new Error("404 " + p)); };
    const loader = core.createLoader(fetchJSON);   // no datasets arg -> DATASETS
    await loader.loadIndex("goi");
    expect(calls).toContain("data/goi/index.json");
  });

  it("tolerates lessons with missing sections or cards", async () => {
    const fetchJSON = (p) => Promise.resolve(
      p.indexOf("nosections") >= 0 ? { week: 1, day: 1 } : { week: 1, day: 1, sections: [{ name: "x" }] }
    );
    const loader = core.createLoader(fetchJSON, DATASETS);
    expect(await loader.loadLessonCards("goi", "nosections.json")).toEqual([]);
    expect(await loader.loadLessonCards("goi", "nocards.json")).toEqual([]);
  });
});
