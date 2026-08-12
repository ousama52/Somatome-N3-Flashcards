import { describe, it, expect } from "vitest";
import core from "../public/assets/js/core.js";
import { makeStorage } from "./mock-data/fixtures.js";

describe("review queue: add / remove / toggle", () => {
  it("adds an item and reports membership + count", () => {
    const rm = core.createReviewManager(makeStorage());
    rm.add("goi_w01_d01_001");
    expect(rm.has("goi_w01_d01_001")).toBe(true);
    expect(rm.count("goi")).toBe(1);
  });

  it("removes an item", () => {
    const rm = core.createReviewManager(makeStorage());
    rm.add("goi_w01_d01_001");
    rm.remove("goi_w01_d01_001");
    expect(rm.has("goi_w01_d01_001")).toBe(false);
    expect(rm.count("goi")).toBe(0);
  });

  it("toggle returns the new state and flips membership", () => {
    const rm = core.createReviewManager(makeStorage());
    expect(rm.toggle("goi_w01_d01_001")).toBe(true);
    expect(rm.has("goi_w01_d01_001")).toBe(true);
    expect(rm.toggle("goi_w01_d01_001")).toBe(false);
    expect(rm.has("goi_w01_d01_001")).toBe(false);
  });

  it("prevents duplicates", () => {
    const rm = core.createReviewManager(makeStorage());
    rm.add("goi_w01_d01_001");
    rm.add("goi_w01_d01_001");
    expect(rm.getAll("goi")).toEqual(["goi_w01_d01_001"]);
  });
});

describe("review queue: dataset separation", () => {
  it("keeps Goi and Kanji lists independent", () => {
    const rm = core.createReviewManager(makeStorage());
    rm.add("goi_w01_d01_001");
    rm.add("kanji_w01_d01_001");
    expect(rm.count("goi")).toBe(1);
    expect(rm.count("kanji")).toBe(1);
    expect(rm.getAll("goi")).not.toContain("kanji_w01_d01_001");   // goi review never has kanji
    expect(rm.getAll("kanji")).not.toContain("goi_w01_d01_001");   // kanji review never has goi
  });
});

describe("review queue: persistence", () => {
  it("saves to storage and reloads into a fresh instance", () => {
    const storage = makeStorage();
    const a = core.createReviewManager(storage);
    a.add("goi_w01_d01_001");
    a.add("kanji_w01_d01_002");

    const b = core.createReviewManager(storage);
    b.load();
    expect(b.has("goi_w01_d01_001")).toBe(true);
    expect(b.has("kanji_w01_d01_002")).toBe(true);
  });

  it("load() tolerates corrupt/empty storage", () => {
    const rm1 = core.createReviewManager(makeStorage("not json{"));
    expect(() => rm1.load()).not.toThrow();
    expect(rm1.count("goi")).toBe(0);

    const rm2 = core.createReviewManager(makeStorage(null));
    rm2.load();
    expect(rm2.count("kanji")).toBe(0);

    // non-array fields are coerced to empty arrays
    const rm3 = core.createReviewManager(makeStorage(JSON.stringify({ goi: "x", kanji: 5 })));
    rm3.load();
    expect(rm3.getAll("goi")).toEqual([]);
    expect(rm3.getAll("kanji")).toEqual([]);
  });

  it("save() never throws even if storage rejects writes", () => {
    const badStorage = { getItem() { return null; }, setItem() { throw new Error("QuotaExceeded"); } };
    const rm = core.createReviewManager(badStorage);
    expect(() => rm.add("goi_w01_d01_001")).not.toThrow();
  });

  it("accepts a custom storage key", () => {
    const storage = makeStorage();
    const rm = core.createReviewManager(storage, "my-review-key");
    rm.add("goi_w01_d01_001");
    expect(storage._raw()).toContain("goi_w01_d01_001");
  });
});
