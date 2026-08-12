// Shared test fixtures: mock datasets + an injectable fetch that mimics the
// browser fetchJSON contract (resolves parsed JSON, rejects on missing/broken).

import goiIndex   from "./goi/index.json";
import goiW1D1    from "./goi/week01_day01.json";
import goiW1D2    from "./goi/week01_day02.json";
import goiW2D1    from "./goi/week02_day01.json";
import kanjiIndex from "./kanji/index.json";
import kanjiW1D1  from "./kanji/week01_day01.json";

// Keyed by "<dir>/<file>" — matches createLoader's `datasets[ds].dir + "/" + file`.
export const FILES = {
  "goi/index.json": goiIndex,
  "goi/week01_day01.json": goiW1D1,
  "goi/week01_day02.json": goiW1D2,
  "goi/week02_day01.json": goiW2D1,
  "kanji/index.json": kanjiIndex,
  "kanji/week01_day01.json": kanjiW1D1
};

// Mock DATASETS whose dir is just the dataset key (so paths become "goi/...").
export const DATASETS = {
  goi:   { key: "goi",   label: "Vocabulary", dir: "goi" },
  kanji: { key: "kanji", label: "Kanji",      dir: "kanji" }
};

// A fetchJSON mock. Records calls (for cache assertions). A path containing
// "broken" rejects with a SyntaxError (invalid JSON); anything not in FILES
// rejects with an HTTP 404 (missing file).
export function makeFetch() {
  const calls = [];
  function fetchJSON(path) {
    calls.push(path);
    if (path.indexOf("broken") >= 0) return Promise.reject(new SyntaxError("Unexpected token < in JSON"));
    if (Object.prototype.hasOwnProperty.call(FILES, path)) {
      return Promise.resolve(JSON.parse(JSON.stringify(FILES[path]))); // deep clone
    }
    return Promise.reject(new Error("HTTP 404 · " + path));
  }
  fetchJSON.calls = calls;
  return fetchJSON;
}

// A minimal in-memory localStorage-like store for ReviewManager tests.
export function makeStorage(initial) {
  let value = typeof initial === "string" ? initial : null;
  return {
    getItem() { return value; },
    setItem(_k, v) { value = String(v); },
    _raw() { return value; }
  };
}
