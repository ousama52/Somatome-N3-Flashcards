/* =========================================================================
   Sōmatome N3 Flashcards — Version 2.0
   Vanilla JS. No frameworks, no build step, no backend.
   Data loaded dynamically from data/<dataset>/{index.json, weekXX_dayXX.json}.
   ========================================================================= */

"use strict";

/* ---------- Core (pure business logic, shared with the test suite) ----------
   core.js is loaded first (classic script) and exposes window.SomatomeCore.  */

const C = window.SomatomeCore;
const {
  DATASETS, GOI_FIELDS, fisherYates, datasetOf, parseId, sortIndex,
  normalizeCard, matchesSearch, visibleGoiFields, groupByLesson,
  resolveInitialTheme, nextTheme, createReviewManager, createLoader,
  deckBuildOrder, deckCurrent, deckNext, deckPrev, deckRestart, deckReshuffle, deckProgress
} = C;

const THEME_KEY = "somatome-theme";

/* ---------- State ---------- */

const state = {
  dataset: "goi",
  mode: "browse",                       // "browse" | "flashcards" | "review"
  reviewSub: "browse",                  // within review: "browse" | "flashcards"
  reviewWeek: "all",                    // "all" | <week number>
  index: { goi: null, kanji: null },
  selection: { goi: new Set(), kanji: new Set() },  // Set of "week|day|file"
  search: "",
  flashHost: null,                      // element currently hosting the flashcard stage
  deck: { cards: [], order: [], pos: 0, flipped: false, complete: false, sig: null, lessons: [] }
};

// Review list — single source of truth, backed by localStorage (see core.js).
const ReviewManager = createReviewManager(window.localStorage, "somatome-review");

// Lesson loader — caches lesson files (see core.js).
const loader = createLoader(fetchJSON, DATASETS);

/* ---------- DOM helpers ---------- */

const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

function el(tag, opts = {}, kids = []) {
  const n = document.createElement(tag);
  if (opts.class) n.className = opts.class;
  if (opts.text != null) n.textContent = opts.text;
  if (opts.attrs) for (const [k, v] of Object.entries(opts.attrs)) n.setAttribute(k, v);
  if (opts.on) for (const [ev, fn] of Object.entries(opts.on)) n.addEventListener(ev, fn);
  for (const c of [].concat(kids)) if (c != null) n.appendChild(typeof c === "string" ? document.createTextNode(c) : c);
  return n;
}

function status(msg, isError) {
  const s = $("#status");
  s.textContent = msg || "";
  s.hidden = !msg;
  s.classList.toggle("status--error", !!isError);
}

/* ---------- Theme ---------- */

function currentTheme() {
  return document.documentElement.getAttribute("data-theme") || "light";
}
function setTheme(t) {
  document.documentElement.setAttribute("data-theme", t);
  try { localStorage.setItem(THEME_KEY, t); } catch (e) {}
}
function toggleTheme() { setTheme(nextTheme(currentTheme())); }

/* ---------- Data loading (cached) ---------- */

async function fetchJSON(path) {
  const res = await fetch(path, { cache: "no-cache" });
  if (!res.ok) throw new Error("HTTP " + res.status + " · " + path);
  return res.json();
}

// Load (and memoize) a dataset index via the core loader.
async function loadIndex(ds) {
  if (state.index[ds]) return state.index[ds];
  state.index[ds] = await loader.loadIndex(ds);
  return state.index[ds];
}

// Load one lesson's normalized cards (core loader caches by "dataset/file").
function loadLessonCards(ds, file) {
  return loader.loadLessonCards(ds, file);
}

/* ---------- Selection ---------- */

const lessonKey = (w, d, f) => w + "|" + d + "|" + f;
const selSet = () => state.selection[state.dataset];

function selectedLessons() {
  const set = selSet(), idx = state.index[state.dataset];
  if (!idx) return [];
  const out = [];
  for (const w of idx.weeks)
    for (const d of w.days)
      if (set.has(lessonKey(w.week, d.day, d.file)))
        out.push({ week: w.week, day: d.day, file: d.file, cards: d.cards });
  return out;
}

function selectionSignature() {
  return state.dataset + "::" + selectedLessons().map(l => l.file).join(",");
}

/* ---------- Utilities ---------- */

async function buildSelectedCards() {
  const out = [];
  for (const l of selectedLessons()) out.push(...await loadLessonCards(state.dataset, l.file));
  return out;
}

/* ---------- Sidebar rendering ---------- */

async function renderSidebar() {
  // dataset + mode segmented active states
  $$("#dataset-selector .seg").forEach(b => b.classList.toggle("seg--active", b.dataset.key === state.dataset));
  $$("#mode-selector .seg").forEach(b => b.classList.toggle("seg--active", b.dataset.mode === state.mode));

  const tree = $("#lesson-tree");
  tree.innerHTML = "";

  let idx;
  try { idx = await loadIndex(state.dataset); }
  catch (err) {
    status("Could not load the " + DATASETS[state.dataset].label +
      " index. Serve the folder over a local web server (see README). " + err.message, true);
    return;
  }
  status("");

  const set = selSet();

  for (const w of idx.weeks) {
    const dayRows = [];
    const weekChk = el("input", { attrs: { type: "checkbox", "aria-label": "Select all of week " + w.week } });

    const chevron = el("span", { class: "week__chevron", text: "▾" });
    const head = el("div", { class: "week__head" }, [
      chevron,
      weekChk,
      el("span", { class: "week__title", text: "Week " + w.week }),
      el("span", { class: "week__meta", text: w.days.length + " days" })
    ]);

    const daysWrap = el("div", { class: "week__days" });
    for (const d of w.days) {
      const key = lessonKey(w.week, d.day, d.file);
      const chk = el("input", { attrs: { type: "checkbox" } });
      chk.checked = set.has(key);
      chk.addEventListener("change", () => {
        if (chk.checked) set.add(key); else set.delete(key);
        syncWeek(); afterSelectionChange();
      });
      const row = el("label", { class: "day" }, [
        chk,
        el("span", { class: "day__name", text: "Day " + d.day }),
        el("span", { class: "day__count", text: d.cards })
      ]);
      daysWrap.appendChild(row);
      dayRows.push({ chk, key });
    }

    const tools = el("div", { class: "week__tools" }, [
      el("button", { class: "link-btn", text: "Select week", on: { click: () => setWeek(true) } }),
      el("button", { class: "link-btn", text: "Clear week", on: { click: () => setWeek(false) } })
    ]);

    function setWeek(on) {
      dayRows.forEach(r => { r.chk.checked = on; if (on) set.add(r.key); else set.delete(r.key); });
      syncWeek(); afterSelectionChange();
    }
    function syncWeek() {
      const checked = dayRows.filter(r => r.chk.checked).length;
      weekChk.checked = checked === dayRows.length && dayRows.length > 0;
      weekChk.indeterminate = checked > 0 && checked < dayRows.length;
    }

    weekChk.addEventListener("change", () => setWeek(weekChk.checked));
    // Toggle collapse when clicking the header (but not when hitting the checkbox).
    head.addEventListener("click", (e) => { if (e.target !== weekChk) weekBox.classList.toggle("collapsed"); });

    const weekBox = el("section", { class: "week collapsed" }, [head, daysWrap, tools]);
    tree.appendChild(weekBox);
    syncWeek();
  }

  updateSelectionSummary();
}

function updateSelectionSummary() {
  const lessons = selectedLessons();
  const cards = lessons.reduce((s, l) => s + (l.cards || 0), 0);
  $("#selection-summary").textContent = lessons.length === 0
    ? "No lessons selected"
    : lessons.length + " lesson" + (lessons.length === 1 ? "" : "s") + " · " + cards + " cards";
}

// Called whenever the selection changes.
function afterSelectionChange() {
  updateSelectionSummary();
  // Rebuild content for the active mode using the new selection.
  renderMain();
}

/* ---------- Main content ---------- */

function renderMain() {
  const searchWrap = $(".topbar__search");
  const searchVisible = state.mode === "browse" || (state.mode === "review" && state.reviewSub === "browse");
  searchWrap.style.visibility = searchVisible ? "visible" : "hidden";
  if (state.mode === "browse") renderBrowse();
  else if (state.mode === "flashcards") renderFlashcards();
  else renderReview();
}

/* ---------- Browse (full-lesson responsive grid) ---------- */

async function renderBrowse() {
  const content = $("#content");
  const lessons = selectedLessons();

  if (!lessons.length) {
    content.innerHTML = "";
    content.appendChild(emptyState("📚", "No lessons selected", "Pick one or more lessons from the sidebar."));
    updateProgress(null);
    return;
  }

  status("");
  let cards;
  try { cards = await buildSelectedCards(); }         // cached, in book order
  catch (err) { status("Failed to load lesson data: " + err.message, true); return; }

  const q = state.search.trim().toLowerCase();
  content.innerHTML = "";
  const shown = renderCardSections(content, cards, q);

  if (q && shown === 0)
    content.appendChild(emptyState("🔍", "No matches", "Nothing matches “" + state.search.trim() + "”."));

  const label = lessons.length === 1 ? "Week " + lessons[0].week + " · Day " + lessons[0].day : lessons.length + " lessons";
  updateProgress({ browse: true, label, shown: q ? shown : cards.length, total: cards.length });
}

function goiBrowseCard(c) {
  const parts = [];
  for (const f of visibleGoiFields(c.originalData)) {   // non-empty fields, book order
    const v = f.value;
    if (f.big)      parts.push(el("div", { class: "card__jp", text: v }));
    else if (f.reading) parts.push(el("div", { class: "card__reading", text: v }));
    else if (f.pos) parts.push(el("div", { class: "card__pos", text: v }));
    else parts.push(el("div", { class: "card__row" }, [
      el("div", { class: "card__label", text: f.label }),
      el("div", { class: "card__val" + (f.my ? " card__val--my" : ""), text: v })
    ]));
  }
  const card = el("article", { class: "card" }, parts);
  card.appendChild(starButton(c.id, onGridStarChange));
  return card;
}

function kanjiBrowseCard(c) {
  const r = c.originalData;
  const parts = [ el("div", { class: "card__jp", text: r.kanji || "" }) ];
  if (r.reading && r.reading.trim()) parts.push(el("div", { class: "card__reading", text: r.reading }));
  parts.push(el("div", { class: "card__row" }, [
    el("div", { class: "card__label", text: "English" }),
    el("div", { class: "card__val", text: r.english || "" })
  ]));
  if (r.burmese && r.burmese.trim()) parts.push(el("div", { class: "card__row" }, [
    el("div", { class: "card__label", text: "Burmese" }),
    el("div", { class: "card__val card__val--my", text: r.burmese })
  ]));
  const card = el("article", { class: "card" }, parts);
  card.appendChild(starButton(c.id, onGridStarChange));
  return card;
}

// When a grid star is toggled while on the Review browse page, unstarred
// items must disappear immediately, so re-render the review grid.
function onGridStarChange() {
  if (state.mode === "review" && state.reviewSub === "browse") renderReview();
}

/* ---------- Shared grid renderer (Browse + Review Browse) ---------- */
// Groups a flat card list by Week/Day (in order) and renders responsive grids.
// Returns the number of cards actually shown after the search filter.
function renderCardSections(container, cards, q) {
  let shown = 0;
  for (const g of groupByLesson(cards)) {
    const filtered = q ? g.cards.filter(c => matchesSearch(c, q)) : g.cards;
    if (!filtered.length) continue;
    shown += filtered.length;
    const grid = el("div", { class: "browse-grid" });
    filtered.forEach(c => grid.appendChild(state.dataset === "kanji" ? kanjiBrowseCard(c) : goiBrowseCard(c)));
    container.appendChild(el("section", { class: "browse-lesson" }, [
      el("div", { class: "browse-lesson__head" }, [
        el("span", { class: "browse-lesson__title", text: "Week " + g.week + " · Day " + g.day }),
        el("span", { class: "browse-lesson__sub", text: filtered.length + (q ? " match" + (filtered.length === 1 ? "" : "es") : " entr" + (filtered.length === 1 ? "y" : "ies")) })
      ]),
      grid
    ]));
  }
  return shown;
}

function emptyState(icon, title, sub, actionLabel, actionFn) {
  const kids = [
    el("div", { class: "empty-state__icon", text: icon }),
    el("div", { class: "empty-state__title", text: title }),
    el("div", { text: sub || "" })
  ];
  if (actionLabel) kids.push(el("button", { class: "btn btn--primary", attrs: { type: "button", style: "margin-top:14px" }, text: actionLabel, on: { click: actionFn } }));
  return el("div", { class: "empty-state" }, kids);
}

/* ---------- Review stars (used by browse cards and the flashcard) ---------- */

function paintStar(btn, on) {
  btn.textContent = on ? "★" : "☆";
  btn.classList.toggle("star-btn--on", on);
  btn.setAttribute("aria-pressed", String(on));
  btn.setAttribute("title", on ? "Remove from review" : "Add to review");
}

// A star button bound to a card id. `onChange` runs after a toggle (for sync).
function starButton(id, onChange) {
  const btn = el("button", { class: "star-btn", attrs: { type: "button", "aria-label": "Toggle review" } });
  paintStar(btn, ReviewManager.has(id));
  btn.addEventListener("click", (e) => {
    e.stopPropagation();                 // never flip / never open a card
    const now = ReviewManager.toggle(id);
    btn.classList.remove("star-btn--pop"); void btn.offsetWidth; btn.classList.add("star-btn--pop");
    paintStar(btn, now);
    updateReviewCount();
    if (onChange) onChange(now);
  });
  return btn;
}

// Update the Review tab label (and any visible review header count).
function updateReviewCount() {
  const n = ReviewManager.count(state.dataset);
  const tab = $("#mode-review");
  if (tab) tab.textContent = (n > 0 ? "★" : "☆") + " Review (" + n + ")";
  const hc = $("#review-count");
  if (hc) hc.textContent = "(" + n + ")";
}

/* ---------- Flashcards ---------- */

// Normal flashcards (from the sidebar lesson selection).
async function renderFlashcards() {
  const content = $("#content");
  const lessons = selectedLessons();

  if (!lessons.length) {
    content.innerHTML = "";
    content.appendChild(emptyState("🃏", "No lessons selected", "Pick lessons in the sidebar, then study here."));
    updateProgress(null);
    state.deck.sig = null;
    return;
  }

  status("");
  let cards;
  try { cards = await buildSelectedCards(); }
  catch (err) { status("Failed to load lesson data: " + err.message, true); return; }
  if (!cards.length) { content.innerHTML = ""; content.appendChild(emptyState("🃏", "No cards", "The selected lessons have no cards.")); return; }

  ensureDeck(cards, selectionSignature(), lessons.map(l => "Week " + l.week + " · Day " + l.day));
  mountFlashStage(content);
  renderFlashcard();
}

function ctrlBtn(id, text, cls, fn) {
  return el("button", { class: cls, attrs: { type: "button", id }, text, on: { click: fn } });
}

// (Re)build the deck only when the source signature changes.
function ensureDeck(cards, sig, labels) {
  if (sig !== state.deck.sig) {
    state.deck.cards = cards;
    state.deck.lessons = labels;
    buildDeckOrder(true);
    state.deck.sig = sig;
  }
}

// Build the flashcard stage inside `host` (reused by normal + review flashcards).
// Always rebuilds the scaffold; per-card updates go through renderFlashcard().
function mountFlashStage(host) {
  state.flashHost = host;
  host.innerHTML = "";

  const star = el("button", { class: "star-btn star-btn--flash", attrs: { type: "button", id: "flash-star", "aria-label": "Toggle review" } });
  star.addEventListener("click", (e) => {
    e.stopPropagation();                         // star click must not flip the card
    const card = currentCard();
    const now = ReviewManager.toggle(card.id);
    star.classList.remove("star-btn--pop"); void star.offsetWidth; star.classList.add("star-btn--pop");
    paintStar(star, now);
    updateReviewCount();
  });

  const cardEl = el("div", { class: "flash-card", attrs: { id: "flash-card", role: "button", tabindex: "0", "aria-label": "Flashcard. Activate to reveal the answer." } }, [
    star,
    el("div", { class: "flash-card__inner" }, [
      el("div", { class: "flash-face flash-face--front", attrs: { id: "flash-front" } }),
      el("div", { class: "flash-face flash-face--back",  attrs: { id: "flash-back" } })
    ])
  ]);
  const controls = el("div", { class: "flash-controls" }, [
    ctrlBtn("flash-prev", "← Previous", "btn", flashPrev),
    ctrlBtn("flash-next", "Next →", "btn", flashNext),
    ctrlBtn("flash-restart", "Restart", "btn btn--ghost", flashRestart),
    ctrlBtn("flash-shuffle", "Shuffle Again", "btn btn--ghost", flashShuffle),
    ctrlBtn("flash-back", state.mode === "review" ? "Back to Review" : "Back to Lessons", "btn btn--ghost", backToLessons)
  ]);
  host.appendChild(el("div", { class: "flash-wrap" }, [cardEl, controls]));
  cardEl.addEventListener("click", flipCard);
  cardEl.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flipCard(); } });
}

function remountAndRender() {
  mountFlashStage(state.flashHost || $("#content"));
  renderFlashcard();
}

// Thin wrappers over the core deck engine (keeps existing call sites intact).
function buildDeckOrder(shuffle) { return deckBuildOrder(state.deck, shuffle); }
function currentCard() { return deckCurrent(state.deck); }

function renderFlashcard() {
  const d = state.deck;
  if (d.complete) return renderDeckComplete();

  const card = currentCard();
  d.flipped = false;
  const cardEl = $("#flash-card");
  if (cardEl) { cardEl.classList.remove("is-flipped"); cardEl.style.display = ""; }

  const starEl = $("#flash-star");
  if (starEl) paintStar(starEl, ReviewManager.has(card.id));

  const front = $("#flash-front"), back = $("#flash-back");
  front.innerHTML = ""; back.innerHTML = "";

  // Front
  front.appendChild(el("div", { class: "flash-jp", text: card.frontJapanese }));
  if (card.frontReading) front.appendChild(el("div", { class: "flash-reading", text: card.frontReading }));
  front.appendChild(el("div", { class: "flash-hint", text: "Tap · Space to reveal" }));

  // Back — always rendered INSIDE the back face.
  if (state.dataset === "kanji") {
    answer(back, "Reading", card.backReading);
    answer(back, "English", card.backEnglish);
    answer(back, "Burmese", card.backBurmese, "my");
  } else if (card.hasSentence) {
    answer(back, "English", card.backEnglish);
    answer(back, "Sentence English", card.backSentenceEnglish, "sub");
    answer(back, "Burmese", card.backBurmese, "my");
    answer(back, "Sentence Burmese", card.backSentenceBurmese, "sub my");
  } else {
    answer(back, "English", card.backEnglish);
    answer(back, "Burmese", card.backBurmese, "my");
  }

  $("#flash-prev").disabled = d.pos === 0;
  $("#flash-next").disabled = d.pos === d.order.length - 1;
  updateProgress({ browse: false });
}

function answer(container, label, value, variant) {
  if (!value || !String(value).trim()) return;
  let cls = "flash-aval";
  if (variant && variant.includes("sub")) cls += " flash-aval--sub";
  if (variant && variant.includes("my")) cls += " flash-aval--my";
  container.appendChild(el("div", { class: "flash-answer" }, [
    el("div", { class: "flash-alabel", text: label }),
    el("div", { class: cls, text: value })
  ]));
}

function flipCard() {
  const d = state.deck;
  if (d.complete) return;
  d.flipped = !d.flipped;
  $("#flash-card").classList.toggle("is-flipped", d.flipped);
}

function flashNext() {
  const d = state.deck;
  if (d.complete) return;
  deckNext(d);
  if (d.complete) renderDeckComplete(); else renderFlashcard();
}
function flashPrev() {
  const d = state.deck;
  const wasComplete = d.complete;
  deckPrev(d);
  if (wasComplete) remountAndRender();   // rebuild stage when leaving Deck Complete
  else renderFlashcard();
}
function flashRestart() {           // keep current shuffle order
  deckRestart(state.deck); state.deck.flipped = false;
  remountAndRender();               // rebuilds stage (e.g. returning from Deck Complete)
}
function flashShuffle() {           // reshuffle the current deck (same selection / review set)
  deckReshuffle(state.deck); state.deck.flipped = false;
  remountAndRender();
}
function backToLessons() {
  if (state.mode === "review") { state.reviewSub = "browse"; renderReview(); return; }
  // Switch to Browse and (on mobile) reveal the sidebar so lessons are visible.
  setMode("browse");
  if (matchMedia("(max-width: 860px)").matches) openSidebar(true);
}

function renderDeckComplete() {
  const host = state.flashHost || $("#content");
  host.innerHTML = "";
  updateProgress({ browse: false, complete: true });
  const panel = el("div", { class: "flash-wrap" }, [
    el("div", { class: "flash-face", attrs: { style: "max-width:440px;transform:none;backface-visibility:visible" } }, [
      el("div", { class: "flash-jp", text: "Deck Complete" }),
      el("div", { class: "flash-reading", text: "Cards Studied: " + state.deck.order.length }),
      el("div", { class: "flash-answer", attrs: { style: "margin-top:8px" } }, [
        el("div", { class: "flash-alabel", text: "Selected Lessons" }),
        el("ul", { attrs: { style: "margin:6px 0 0;padding:0;list-style:none;text-align:center" } },
          state.deck.lessons.map(n => el("li", { text: n })))
      ])
    ]),
    el("div", { class: "flash-controls" }, [
      ctrlBtn("dc-again", "Study Again", "btn btn--primary", () => { flashRestart(); }),
      ctrlBtn("dc-shuffle", "Shuffle Again", "btn", () => { flashShuffle(); }),
      ctrlBtn("dc-back", state.mode === "review" ? "Back to Review" : "Back to Lessons", "btn btn--ghost", backToLessons)
    ])
  ]);
  host.appendChild(panel);
}

/* ---------- Review page (⭐ Need to Review) ---------- */

// Weeks (numbers) that currently have at least one starred item in this dataset.
function reviewWeeksPresent() {
  const set = new Set();
  for (const id of ReviewManager.getAll(state.dataset)) { const m = /_w(\d+)_d/.exec(id); if (m) set.add(+m[1]); }
  return [...set].sort((a, b) => a - b);
}

// Starred cards for the current dataset, optionally limited to one week.
// Loads ONLY the lesson files that actually contain starred ids (then cached).
async function getReviewCards(weekFilter) {
  const ds = state.dataset;
  const ids = new Set(ReviewManager.getAll(ds));
  if (!ids.size) return [];
  const idx = await loadIndex(ds);
  const out = [];
  for (const w of idx.weeks) {
    if (weekFilter !== "all" && w.week !== +weekFilter) continue;
    for (const d of w.days) {
      let need = false;
      for (const id of ids) { const m = /_w(\d+)_d(\d+)_/.exec(id); if (m && +m[1] === w.week && +m[2] === d.day) { need = true; break; } }
      if (!need) continue;
      const cards = await loadLessonCards(ds, d.file);
      for (const c of cards) if (ids.has(c.id)) out.push(c);
    }
  }
  return out;
}

function segBtn(label, active, fn) {
  return el("button", { class: "seg" + (active ? " seg--active" : ""), attrs: { type: "button" }, text: label, on: { click: fn } });
}
function chip(label, active, fn) {
  return el("button", { class: "week-chip" + (active ? " week-chip--active" : ""), attrs: { type: "button" }, text: label, on: { click: fn } });
}
function setReviewWeek(w) { if (state.reviewWeek === w) return; state.reviewWeek = w; state.deck.sig = null; renderMain(); }

async function renderReview() {
  const content = $("#content");
  content.innerHTML = "";
  updateReviewCount();
  const total = ReviewManager.count(state.dataset);

  // Header: title + sub-mode toggle + week chips
  const subSeg = el("div", { class: "segmented review-sub" }, [
    segBtn("Browse", state.reviewSub === "browse", () => { if (state.reviewSub !== "browse") { state.reviewSub = "browse"; renderMain(); } }),
    segBtn("Flashcards", state.reviewSub === "flashcards", () => { if (state.reviewSub !== "flashcards") { state.reviewSub = "flashcards"; state.deck.sig = null; renderMain(); } })
  ]);

  const chips = el("div", { class: "week-chips" }, [ chip("All", state.reviewWeek === "all", () => setReviewWeek("all")) ]);
  reviewWeeksPresent().forEach(w => chips.appendChild(chip("Week " + w, state.reviewWeek === w, () => setReviewWeek(w))));

  content.appendChild(el("div", { class: "review-head glass" }, [
    el("div", { class: "review-title" }, [
      el("span", { class: "review-star", text: "★" }),
      el("span", { text: " Need to Review " }),
      el("span", { class: "review-count", attrs: { id: "review-count" }, text: "(" + total + ")" })
    ]),
    subSeg,
    (reviewWeeksPresent().length ? chips : null)
  ]));

  const body = el("div", { class: "review-body" });
  content.appendChild(body);

  if (total === 0) {
    body.appendChild(emptyState("⭐", "No Review Items Yet",
      "While studying, tap the ☆ on any card to add it to your review list. Starred items appear here automatically.",
      "Go Study", () => setMode("browse")));
    updateProgress(null);
    state.deck.sig = null;
    return;
  }

  if (state.reviewSub === "browse") await renderReviewBrowse(body);
  else await renderReviewFlashcards(body);
}

async function renderReviewBrowse(body) {
  let cards;
  try { cards = await getReviewCards(state.reviewWeek); }
  catch (err) { status("Failed to load review data: " + err.message, true); return; }

  if (!cards.length) {
    body.appendChild(emptyState("⭐", "Nothing here for this filter", "Try another week, or choose “All”."));
    updateProgress({ browse: true, label: "Review", shown: 0, total: 0 });
    return;
  }
  const q = state.search.trim().toLowerCase();
  const shown = renderCardSections(body, cards, q);
  if (q && shown === 0) body.appendChild(emptyState("🔍", "No matches", "Nothing matches “" + state.search.trim() + "”."));

  const label = "Review" + (state.reviewWeek === "all" ? "" : " · Week " + state.reviewWeek);
  updateProgress({ browse: true, label, shown: q ? shown : cards.length, total: cards.length });
}

async function renderReviewFlashcards(body) {
  let cards;
  try { cards = await getReviewCards(state.reviewWeek); }
  catch (err) { status("Failed to load review data: " + err.message, true); return; }

  if (!cards.length) {
    body.appendChild(emptyState("🃏", "Nothing here for this filter", "Star some items, or pick another week."));
    updateProgress(null);
    state.deck.sig = null;
    return;
  }
  const sig = "review::" + state.dataset + "::" + state.reviewWeek + "::" + ReviewManager.getAll(state.dataset).slice().sort().join(",");
  ensureDeck(cards, sig, ["Review" + (state.reviewWeek === "all" ? "" : " · Week " + state.reviewWeek)]);
  mountFlashStage(body);
  renderFlashcard();
}

/* ---------- Progress bar / topbar ---------- */

function updateProgress(info) {
  const lessonEl = $("#progress-lesson"), countEl = $("#progress-count"), fill = $("#progress-fill");
  const bar = $(".progress-bar");

  if (!info) {
    lessonEl.textContent = "—"; countEl.textContent = "";
    fill.style.width = "0%"; bar.setAttribute("aria-valuenow", "0");
    return;
  }

  if (info.browse) {
    lessonEl.textContent = info.label || "—";
    countEl.textContent = (state.search.trim() ? info.shown + " / " : "") + info.total + " cards";
    const pct = info.total ? Math.round((info.shown / info.total) * 100) : 0;
    fill.style.width = pct + "%"; bar.setAttribute("aria-valuenow", String(pct));
    return;
  }

  // Flashcard mode
  const d = state.deck;
  if (info.complete) {
    lessonEl.textContent = "Complete";
    countEl.textContent = d.order.length + " / " + d.order.length;
    fill.style.width = "100%"; bar.setAttribute("aria-valuenow", "100");
    return;
  }
  const card = currentCard();
  const p = deckProgress(d);
  lessonEl.textContent = "Week " + card.week + " · Day " + card.day;
  countEl.textContent = "Card " + p.n + " / " + p.total + " · " + p.pct + "%";
  fill.style.width = p.pct + "%"; bar.setAttribute("aria-valuenow", String(p.pct));
}

/* ---------- Mode / dataset switching ---------- */

function setMode(mode) {
  if (state.mode === mode) return;
  state.mode = mode;
  $$("#mode-selector .seg").forEach(b => b.classList.toggle("seg--active", b.dataset.mode === mode));
  renderMain();
}

async function setDataset(ds) {
  if (state.dataset === ds) return;
  state.dataset = ds;
  state.search = ""; $("#search").value = "";
  state.reviewWeek = "all";                    // review lists are per-dataset
  state.deck.sig = null;                       // force deck rebuild for new dataset
  updateReviewCount();
  await renderSidebar();                       // reloads only this dataset's index (cached)
  renderMain();
}

/* ---------- Scroll shadows (subtle top/bottom fades on scroll areas) ---------- */

function mountEdgeFades(area) {
  area.querySelectorAll(":scope > .edge-fade").forEach(n => n.remove());
  const top = el("div", { class: "edge-fade edge-fade--top" });
  const bot = el("div", { class: "edge-fade edge-fade--bottom" });
  area.insertBefore(top, area.firstChild);
  area.appendChild(bot);
  area._ef = { top, bot };
  updateEdgeFades(area);
}

function updateEdgeFades(area) {
  if (!area || !area._ef) return;
  const up = area.scrollTop > 4;
  const down = area.scrollTop + area.clientHeight < area.scrollHeight - 4;
  area._ef.top.classList.toggle("edge-fade--show", up);
  area._ef.bot.classList.toggle("edge-fade--show", down);
}

// Attach edge fades to a persistent scroll container and keep them in sync as
// content is re-rendered / resized. Fades are re-mounted after innerHTML wipes.
function setupScrollArea(area) {
  if (!area) return;
  area.addEventListener("scroll", () => updateEdgeFades(area), { passive: true });
  window.addEventListener("resize", () => updateEdgeFades(area), { passive: true });

  let mo = null;
  const ensure = () => {
    if (mo) mo.disconnect();
    mountEdgeFades(area);                 // rebuild + reposition (top first, bottom last)
    if (mo) mo.observe(area, { childList: true });
  };
  if ("MutationObserver" in window) { mo = new MutationObserver(ensure); }
  if ("ResizeObserver" in window) { new ResizeObserver(() => updateEdgeFades(area)).observe(area); }
  ensure();
}

/* ---------- Mobile sidebar ---------- */

function openSidebar(open) {
  $("#app").classList.toggle("app--menu", open);
  $("#scrim").hidden = !open;
  $("#menu-toggle").setAttribute("aria-expanded", String(open));
}

/* ---------- Events ---------- */

function wire() {
  $("#theme-toggle").addEventListener("click", toggleTheme);

  $$("#dataset-selector .seg").forEach(b => b.addEventListener("click", () => setDataset(b.dataset.key)));
  $$("#mode-selector .seg").forEach(b => b.addEventListener("click", () => setMode(b.dataset.mode)));

  $("#select-all").addEventListener("click", () => selectAll(true));
  $("#clear-all").addEventListener("click", () => selectAll(false));

  $("#search").addEventListener("input", (e) => {
    state.search = e.target.value;
    if (state.mode === "browse") renderBrowse();
  });

  $("#menu-toggle").addEventListener("click", () => openSidebar(!$("#app").classList.contains("app--menu")));
  $("#scrim").addEventListener("click", () => openSidebar(false));

  document.addEventListener("keydown", onKeydown);
}

function selectAll(on) {
  const set = selSet(), idx = state.index[state.dataset];
  if (!idx) return;
  set.clear();
  if (on) for (const w of idx.weeks) for (const d of w.days) set.add(lessonKey(w.week, d.day, d.file));
  renderSidebar();
  renderMain();
}

function onKeydown(e) {
  const tag = (e.target.tagName || "").toLowerCase();
  const typing = tag === "input" || tag === "textarea" || tag === "select";

  if (e.key === "Escape") {
    if ($("#app").classList.contains("app--menu")) { openSidebar(false); return; }
    if (typing) { e.target.blur(); return; }
    setMode("browse");                    // return to lesson browsing
    if (matchMedia("(max-width: 860px)").matches) openSidebar(true);
    return;
  }

  if (typing) return;                     // don't hijack typing in the search box

  const inFlash = state.mode === "flashcards" || (state.mode === "review" && state.reviewSub === "flashcards");
  if (!inFlash) return;
  if (!$("#flash-card")) return;          // e.g. on the Deck Complete screen

  switch (e.key) {
    case " ": case "Spacebar": e.preventDefault(); flipCard(); break;
    case "ArrowRight": e.preventDefault(); flashNext(); break;
    case "ArrowLeft":  e.preventDefault(); flashPrev(); break;
    case "r": case "R": e.preventDefault(); flashRestart(); break;
    case "s": case "S": e.preventDefault(); flashShuffle(); break;
    case "f": case "F": e.preventDefault(); { const s = $("#flash-star"); if (s) s.click(); } break;
  }
}

/* ---------- Boot ---------- */

document.addEventListener("DOMContentLoaded", async () => {
  ReviewManager.load();
  wire();
  updateReviewCount();
  await renderSidebar();
  renderMain();
  setupScrollArea($("#content"));
  setupScrollArea($(".sidebar__scroll"));
});
