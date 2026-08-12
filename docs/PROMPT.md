# PROJECT: Sōmatome N3 Flashcard Web Application (Master Specification)

## 1. Overview

Build a production-ready single-page offline flashcard application using
only HTML, CSS and Vanilla JavaScript. No frameworks, backend, database,
build tools or server-side code.

The application must work: - locally using a static web server - as a
deployed static website (Netlify, GitHub Pages, Cloudflare Pages)

## 2. Existing Data

The datasets already exist.

Do NOT regenerate or overwrite them.

    data/
      goi/
        index.json
        stats.json
        weekXX_dayXX.json
      kanji/
        index.json
        stats.json
        weekXX_dayXX.json

Load all JSON dynamically with fetch(). Never hardcode week/day/file
names.

## 3. Files to Generate

-   index.html
-   style.css
-   app.js
-   README.md
-   LICENSE
-   netlify.toml
-   \_redirects

Use only relative paths.

## 4. Dataset Selector

Provide:

-   Goi Vocabulary
-   Kanji

Changing dataset reloads only that dataset's index.json.

## 5. Lesson Selection

Display Week → Day hierarchy from index.json.

Support: - one lesson - multiple lessons

Selections persist when switching between Browse and Flashcards.

## 6. Browse Mode

Purpose: passive memorization.

No shuffle.

Display book order.

Buttons: - Previous - Next

### Goi Browse

Display every NON EMPTY field only.

Order:

Japanese

Reading

Book English

English

Burmese

Part of Speech

Example Sentence

Sentence Reading

Sentence English

Sentence Burmese

Hide empty labels.

### Kanji Browse

Display: - Kanji - Reading - English

## 7. Flashcard Mode

Purpose: active recall.

The user answers mentally.

No input.

No multiple choice.

No scoring.

No correctness tracking.

Clicking card reveals answer.

### Deck Creation

When Start Flashcards is clicked:

1.  Load all selected lesson files.
2.  Merge sections.
3.  Flatten cards.
4.  Shuffle using Fisher-Yates.
5.  Start at first card.

Each card appears exactly once until deck completion.

### Progress

Always display:

Card X / Total

### Goi Front

If sentence exists:

Front:

sentence

sentence_reading

Else:

kanji

reading

### Goi Back

If sentence exists:

English

Sentence English

Burmese

Sentence Burmese

Else:

English

Burmese

### Kanji Front

Kanji only.

### Kanji Back

Reading

English

### Controls

Click card = Flip

Buttons:

Previous

Next

Restart

Shuffle Again

Back to Lesson Selection

Restart keeps order.

Shuffle Again reshuffles same lesson selection.

### Deck Complete

Display:

Deck Complete

Cards Studied

Selected Lessons

Buttons:

Study Again

Shuffle Again

Back to Lesson Selection

## 8. Internal Model

Normalize data.

Suggested model:

id dataset week day section frontJapanese frontReading backEnglish
backBurmese originalData

For Goi:

sentence -\> front if present.

Otherwise kanji/reading.

For Kanji:

frontJapanese = kanji

frontReading = ""

back = reading + english

One reusable flashcard engine for both datasets.

## 9. UI

Simple.

Minimal.

Readable.

Responsive.

Flip animation optional.

## 10. Keyboard

Space = Flip

Right = Next

Left = Previous

R = Restart

S = Shuffle Again

## 11. Deployment

Generate netlify.toml.

Generate \_redirects if needed.

Compatible with:

-   Netlify
-   GitHub Pages
-   Cloudflare Pages

If authenticated Netlify CLI already exists locally, deploy and return
URL.

Otherwise explain minimal deployment commands only.

Never ask for credentials.

## 12. Validation

Verify:

-   JSON loads
-   Relative paths
-   UTF-8
-   Browse works
-   Flashcards work
-   Multiple lesson selection
-   Shuffle
-   Restart
-   Progress
-   Offline compatibility
-   Static hosting compatibility

## 13. Final Output

Return complete production-ready source code.

No placeholders.

No pseudocode.

Implement all functionality described above.
