# Sōmatome N3 Flashcards

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Live App](https://img.shields.io/badge/Live-Netlify-00C7B7.svg)](https://somatome-n3-flashcards.netlify.app)
[![Tests](https://img.shields.io/badge/Tests-67%20passing-brightgreen.svg)]()
[![Coverage](https://img.shields.io/badge/Coverage-97%25-brightgreen.svg)]()

A production-ready **offline flashcard web application** for **JLPT N3 Japanese** vocabulary and kanji study. Built with vanilla JavaScript (no frameworks, no build step), featuring glassmorphism UI, responsive design, and comprehensive automated testing.

**Live Demo:** https://somatome-n3-flashcards.netlify.app

---

## ✨ Features

- **Offline-first:** All 2,013 study cards bundled and ready to use without internet
- **Zero runtime dependencies:** Pure HTML, CSS, and vanilla JavaScript
- **Glassmorphism UI:** Modern frosted-glass design with animated background
- **Dual datasets:** 1,265 vocabulary cards + 748 kanji cards with Burmese translations
- **Multiple study modes:** Browse (passive review), Flashcards (active recall), Review Queue (focus on difficult items)
- **Multilingual search:** Find vocabulary across Japanese, English, and Burmese
- **Keyboard-friendly:** Full keyboard navigation for power users
- **Responsive:** Works seamlessly on desktop, tablet, and mobile
- **Persistent state:** Review queue and theme preference saved in localStorage
- **Comprehensive testing:** 67 tests, 97%+ code coverage via Vitest

Two datasets are bundled and loaded dynamically with `fetch()` (nothing about
weeks, days or filenames is hard-coded):

- **Vocabulary (Goi)** — `data/goi/`
- **Kanji** — `data/kanji/`

## 📋 Version History

**v2.4** — Kanji Burmese translations added to all 748 kanji cards

**v2.3** — Production-grade testing framework (67 tests, 97%+ coverage, Vitest)

**v2.2** — Glassmorphism UI overhaul (animated gradient blobs, custom scrollbars, scroll shadows, micro-interactions)

**v2.1** — Review Queue feature (⭐ mark difficult cards, separate study deck)

**v2.0** — Original release

- **Apple-HIG-inspired glassmorphism UI** — frosted panels, soft shadows,
  rounded corners, blurred background, generous spacing.
- **Light / Dark theme toggle** — remembers your choice in `localStorage`,
  defaults to `prefers-color-scheme`, transitions smoothly.
- **Sidebar layout** — dataset, mode, and the Week→Day lesson tree live in a
  sidebar (collapsible on mobile); the main area shows Browse or Flashcards.
- **Browse as a responsive grid** — the whole selected lesson renders at once,
  one glass card per entry (3–5 columns on desktop, 2 on tablet, 1 on mobile).
- **Instant search** — filter Browse by Japanese / English / Burmese as you
  type.
- **Animated progress bar** — `Week X · Day Y`, `Card n / total`, and percent.
- **Fixed flashcard back rendering** — answer content is rendered *inside* the
  card's back face (the flip uses a CSS-grid face-stacking technique so the card
  grows to its tallest face and never spills content onto the control buttons).
- **Lesson caching** — each lesson JSON is fetched at most once.

## Modes

**Browse** (passive review): entire selected lesson(s) in book order as a grid.
- *Goi* card shows every non-empty field, in order: Japanese, Reading, Book
  English, English, Burmese, Part of Speech, Example Sentence, Sentence Reading,
  Sentence English, Sentence Burmese. Empty fields are hidden.
- *Kanji* card shows Kanji, Reading, English.

**Flashcards** (active recall): merged selection → flattened → Fisher-Yates
shuffle → each card once. Click / Space to reveal.
- *Goi front*: the example sentence + reading if present, else word + reading.
- *Goi back*: English (+ Sentence English if a sentence exists), Burmese
  (+ Sentence Burmese if a sentence exists).
- *Kanji front*: kanji. *Kanji back*: reading + English.
- Controls: Previous (disabled on first), Next (disabled on last), Restart
  (keeps shuffle), Shuffle Again (reshuffles the same selection), Back to
  Lessons. A **Deck Complete** screen shows cards studied and lessons.

## Keyboard

`Space` flip · `→` next · `←` previous · `R` restart · `S` shuffle ·
`Esc` return to lesson browsing.

## Running locally

`fetch()` is blocked on the `file://` protocol, so serve the **`public/`**
folder (the deployable site root):

```bash
python -m http.server 8000 --directory public   # then open http://localhost:8000/
# or:  npx serve public   |   (cd public && php -S localhost:8000)
```

## Project structure

```
public/                         # the deployable static site (Netlify publish root)
  index.html · _redirects
  assets/
    css/style.css
    js/core.js                  # pure business logic (utils, model, services, deck engine)
    js/app.js                   # DOM / UI controller
  data/
    goi/   index.json · stats.json · weekXX_dayXX.json
    kanji/ index.json · stats.json · weekXX_dayXX.json
tests/                          # Vitest suites + mock-data/ fixtures
docs/                           # PROMPT.md and specs/ (per-version briefs)
source-materials/               # source PDFs + extracted page images (not deployed)
README.md · LICENSE · package.json · vitest.config.js · netlify.toml
```

Within `public/`, all asset and data paths are **relative**, so the site works
from a domain root or a sub-path.

## Deployment (static — no build)

The publish directory is **`public/`** (configured in `netlify.toml`), so a
deploy ships only the site — never the PDFs, tests, docs, or `node_modules`.

- **Netlify** — drag the `public/` folder onto <https://app.netlify.com/drop>,
  or `netlify deploy --prod` (uses `publish = "public"` from `netlify.toml`).
- **GitHub Pages** — publish the `public/` folder (e.g. a `gh-pages` branch or a
  `/docs`-style setting pointed at `public/`).
- **Cloudflare Pages** — no build command; output directory = `public`.
  `_redirects` (in `public/`) is honoured.

No env vars, secrets or credentials are required.

## Testing (v2.3)

The runtime stays 100% dependency-free static HTML/CSS/JS. The **business logic**
lives in `core.js` (a small DOM-free UMD module: utilities, card normalization,
search, theme resolution, the review manager, the lesson loader, and the
flashcard deck engine). `app.js` is thin DOM glue that consumes `core.js`
(loaded as `window.SomatomeCore` in the browser). Because the logic has no DOM
coupling, it is unit-tested with **[Vitest](https://vitest.dev/)** — a dev-only
dependency; nothing in the deployed site changes.

### Install test dependencies

```bash
npm install        # installs vitest + @vitest/coverage-v8 (devDependencies only)
```

### Run the tests

```bash
npm test           # run the whole suite once
npm run test:watch # watch mode (re-runs on change)
npm run coverage   # run with a coverage report
```

Coverage is written to `coverage/` (`text`, `html`, and `json-summary`). Open
`coverage/index.html` for the line-by-line report. Thresholds are enforced at
**90%** for statements, branches, functions and lines (see `vitest.config.js`);
`npm run coverage` fails if any drops below.

### What's covered

`tests/` contains eight suites mirroring the features:

| Suite | Verifies |
|-------|----------|
| `utils.test.js`    | id/week/day parsing, index sorting, lesson grouping, order building |
| `loader.test.js`   | index + lesson loading, normalization, **caching**, missing/invalid file handling |
| `flashcard.test.js`| deck creation, multi-lesson merge, next/prev, restart, shuffle-again, progress, end-of-deck, Goi/Kanji front-back logic |
| `browse.test.js`   | book order across lessons, non-empty-field display |
| `review.test.js`   | add/remove/toggle, dedupe, persistence, Goi/Kanji separation |
| `search.test.js`   | Japanese/English/Burmese, partial + case-insensitive, empty/no-results |
| `shuffle.test.js`  | Fisher–Yates permutation/coverage, determinism, reshuffle differs |
| `theme.test.js`    | saved preference, system fallback, toggle |

Lightweight mock datasets live in `tests/mock-data/` (they are **not** the
production JSON and never touch it).

### Adding tests for new features

1. Put the new pure logic in `core.js` and export it from the returned API object
   (keep it DOM-free so it stays testable).
2. Consume it from `app.js` via the `window.SomatomeCore` destructure at the top.
3. Add/extend a `tests/*.test.js` suite: `import core from "../core.js"` and, if
   data is needed, add a small fixture under `tests/mock-data/`.
4. Run `npm run coverage` and keep every metric ≥ 90%.

## 🎯 Portfolio

This project demonstrates:

- **Full-stack web development** without frameworks or build tools
- **Test-driven refactoring** (67 tests, 97%+ code coverage)
- **UI/UX design** with modern glassmorphism and responsive layouts
- **Software architecture** (separation of concerns, UMD modules, dependency injection)
- **Data engineering** (manual OCR verification, multilingual enrichment, quality assurance)

For a detailed technical breakdown, see [**PORTFOLIO.md**](./PORTFOLIO.md) — includes architecture diagrams, interview Q&As, and technical highlights.

---

## 📄 License & Attribution

**Application code:** MIT License (see `LICENSE`)

**Study data:** Derived from *Nihongo Sō-matome N3* textbooks. Included for personal study use only; not covered by the MIT license.
