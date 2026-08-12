/* =========================================================================
   Sōmatome N3 — core.js
   Pure, DOM-free business logic shared by the browser app (app.js) and the
   test suite. UMD wrapper: exposes `window.SomatomeCore` in the browser and
   `module.exports` under Node/Vitest. No DOM, fetch, or localStorage is used
   directly here — those are injected, so everything is unit-testable.
   ========================================================================= */

;(function (root, factory) {
  var api = factory();
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (root) root.SomatomeCore = api;
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var DATASETS = {
    goi:   { key: "goi",   label: "Vocabulary", dir: "data/goi" },
    kanji: { key: "kanji", label: "Kanji",      dir: "data/kanji" }
  };

  // Goi Browse field order: dataProperty -> label (+ render flags). Empty hidden.
  var GOI_FIELDS = [
    { prop: "kanji",            label: "Japanese",         jp: true, big: true },
    { prop: "reading",          label: "Reading",          reading: true },
    { prop: "book_english",     label: "Book English" },
    { prop: "english",          label: "English" },
    { prop: "burmese",          label: "Burmese",          my: true },
    { prop: "part_of_speech",   label: "Part of Speech",   pos: true },
    { prop: "sentence",         label: "Example Sentence", jp: true },
    { prop: "sentence_reading", label: "Sentence Reading", reading: true },
    { prop: "sentence_english", label: "Sentence English" },
    { prop: "sentence_burmese", label: "Sentence Burmese", my: true }
  ];

  /* ---------- Utilities ---------- */

  // Fisher–Yates in-place shuffle. `rng` (default Math.random) enables
  // deterministic tests.
  function fisherYates(a, rng) {
    rng = rng || Math.random;
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function buildOrder(n, shuffle, rng) {
    var o = [];
    for (var i = 0; i < n; i++) o.push(i);
    return shuffle ? fisherYates(o, rng) : o;
  }

  function datasetOf(id) {
    return String(id).split("_")[0] === "kanji" ? "kanji" : "goi";
  }

  // Parse "goi_w03_d02_014" -> { dataset, week, day, seq } (or null).
  function parseId(id) {
    var m = /^(goi|kanji)_w(\d+)_d(\d+)_(\d+)$/.exec(String(id));
    return m ? { dataset: m[1], week: +m[2], day: +m[3], seq: +m[4] } : null;
  }

  // Return a new index with weeks and days sorted ascending.
  function sortIndex(idx) {
    var weeks = ((idx && idx.weeks) || []).slice().sort(function (a, b) { return a.week - b.week; });
    weeks.forEach(function (w) { w.days = ((w.days) || []).slice().sort(function (a, b) { return a.day - b.day; }); });
    return { weeks: weeks };
  }

  /* ---------- Normalized card model ---------- */

  function normalizeCard(dataset, week, day, section, raw) {
    var c = { id: raw.id, dataset: dataset, week: week, day: day, section: section || "", originalData: raw };
    if (dataset === "kanji") {
      c.frontJapanese = raw.kanji || "";
      c.frontReading = "";
      c.backReading = raw.reading || "";
      c.backEnglish = raw.english || "";
      c.backBurmese = raw.burmese || "";
      c.hasSentence = false;
    } else {
      var has = !!(raw.sentence && raw.sentence.trim());
      c.hasSentence = has;
      c.frontJapanese = has ? raw.sentence : (raw.kanji || "");
      c.frontReading  = has ? (raw.sentence_reading || "") : (raw.reading || "");
      c.backEnglish = raw.english || "";
      c.backBurmese = raw.burmese || "";
      c.backSentenceEnglish = raw.sentence_english || "";
      c.backSentenceBurmese = raw.sentence_burmese || "";
    }
    return c;
  }

  /* ---------- Search ---------- */

  function matchesSearch(card, q) {
    var r = card.originalData || card;
    var hay = [
      r.kanji, r.reading, r.sentence, r.sentence_reading,   // Japanese
      r.english, r.book_english, r.sentence_english,        // English
      r.burmese, r.sentence_burmese                         // Burmese
    ];
    var needle = String(q).toLowerCase();
    return hay.some(function (v) { return v && String(v).toLowerCase().indexOf(needle) >= 0; });
  }

  /* ---------- Browse helpers ---------- */

  // Non-empty Goi fields, in book order, ready to render.
  function visibleGoiFields(raw) {
    var out = [];
    GOI_FIELDS.forEach(function (f) {
      var v = raw[f.prop];
      if (v && String(v).trim()) out.push(Object.assign({}, f, { value: v }));
    });
    return out;
  }

  // Group a flat card list by Week|Day, preserving first-seen order.
  function groupByLesson(cards) {
    var groups = [], gi = {};
    cards.forEach(function (c) {
      var k = c.week + "|" + c.day;
      if (!(k in gi)) { gi[k] = groups.length; groups.push({ week: c.week, day: c.day, cards: [] }); }
      groups[gi[k]].cards.push(c);
    });
    return groups;
  }

  /* ---------- Theme ---------- */

  function resolveInitialTheme(saved, prefersDark) {
    return (saved === "dark" || saved === "light") ? saved : (prefersDark ? "dark" : "light");
  }
  function nextTheme(cur) { return cur === "dark" ? "light" : "dark"; }

  /* ---------- Review manager (storage injected) ---------- */

  function createReviewManager(storage, key) {
    key = key || "somatome-review";
    var data = { goi: [], kanji: [] };

    function load() {
      try {
        var r = JSON.parse(storage.getItem(key));
        if (r && typeof r === "object") {
          data = { goi: Array.isArray(r.goi) ? r.goi : [], kanji: Array.isArray(r.kanji) ? r.kanji : [] };
        }
      } catch (e) { /* ignore corrupt/absent storage */ }
    }
    function save() {
      try { storage.setItem(key, JSON.stringify(data)); } catch (e) { /* storage may be full/blocked */ }
    }
    var api = {
      load: load,
      save: save,
      has: function (id) { return data[datasetOf(id)].indexOf(id) >= 0; },
      add: function (id) { var ds = datasetOf(id); if (data[ds].indexOf(id) < 0) { data[ds].push(id); save(); } },
      remove: function (id) { var ds = datasetOf(id); var i = data[ds].indexOf(id); if (i >= 0) { data[ds].splice(i, 1); save(); } },
      toggle: function (id) { if (api.has(id)) { api.remove(id); return false; } api.add(id); return true; },
      count: function (ds) { return (data[ds] || []).length; },
      getAll: function (ds) { return (data[ds] || []).slice(); }
    };
    return api;
  }

  /* ---------- Loader (fetch injected, caches lesson files) ---------- */

  function createLoader(fetchJSON, datasets) {
    datasets = datasets || DATASETS;
    var cache = {};
    function loadIndex(ds) {
      return Promise.resolve(fetchJSON(datasets[ds].dir + "/index.json")).then(sortIndex);
    }
    function loadLessonCards(ds, file) {
      var key = ds + "/" + file;
      if (cache[key]) return Promise.resolve(cache[key]);
      return Promise.resolve(fetchJSON(datasets[ds].dir + "/" + file)).then(function (data) {
        var cards = [];
        (data.sections || []).forEach(function (s) {
          (s.cards || []).forEach(function (r) { cards.push(normalizeCard(ds, data.week, data.day, s.name, r)); });
        });
        cache[key] = cards;
        return cards;
      });
    }
    return { loadIndex: loadIndex, loadLessonCards: loadLessonCards, _cache: cache };
  }

  /* ---------- Flashcard deck (pure state machine) ---------- */

  function deckBuildOrder(deck, shuffle, rng) {
    deck.order = buildOrder(deck.cards.length, shuffle, rng);
    deck.pos = 0;
    deck.complete = false;
    return deck;
  }
  function createDeck(cards, opts) {
    opts = opts || {};
    var deck = { cards: cards.slice(), order: [], pos: 0, complete: false };
    deckBuildOrder(deck, opts.shuffle !== false, opts.rng);
    return deck;
  }
  function deckCurrent(deck) { return deck.cards[deck.order[deck.pos]]; }
  function deckNext(deck) {
    if (deck.pos < deck.order.length - 1) deck.pos++;
    else deck.complete = true;
    return deck;
  }
  function deckPrev(deck) {
    if (deck.complete) deck.complete = false;      // step back from Deck Complete -> last card
    else if (deck.pos > 0) deck.pos--;
    return deck;
  }
  function deckRestart(deck) { deck.pos = 0; deck.complete = false; return deck; }         // keep order
  function deckReshuffle(deck, rng) { return deckBuildOrder(deck, true, rng); }
  function deckProgress(deck) {
    var total = deck.order.length;
    var n = Math.min(deck.pos + 1, total);
    return { n: n, total: total, pct: total ? Math.round((n / total) * 100) : 0 };
  }

  return {
    DATASETS: DATASETS,
    GOI_FIELDS: GOI_FIELDS,
    fisherYates: fisherYates,
    buildOrder: buildOrder,
    datasetOf: datasetOf,
    parseId: parseId,
    sortIndex: sortIndex,
    normalizeCard: normalizeCard,
    matchesSearch: matchesSearch,
    visibleGoiFields: visibleGoiFields,
    groupByLesson: groupByLesson,
    resolveInitialTheme: resolveInitialTheme,
    nextTheme: nextTheme,
    createReviewManager: createReviewManager,
    createLoader: createLoader,
    createDeck: createDeck,
    deckBuildOrder: deckBuildOrder,
    deckCurrent: deckCurrent,
    deckNext: deckNext,
    deckPrev: deckPrev,
    deckRestart: deckRestart,
    deckReshuffle: deckReshuffle,
    deckProgress: deckProgress
  };
});
