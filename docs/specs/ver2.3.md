VERSION 2.3 — Automated Testing & Quality Assurance

The application is now feature complete.

Do NOT modify the JSON datasets.

Do NOT change the application behavior unless fixing a confirmed bug.

The purpose of this version is to improve software quality by introducing automated testing.

GOAL

Implement a complete testing framework for the application.

Every core feature should have automated tests.

The tests should help detect regressions whenever new features are added.

TESTING FRAMEWORK

Use a lightweight JavaScript testing framework appropriate for a static application.

Recommended:

Vitest
Jest

Choose whichever integrates most naturally with the existing codebase.

REFACTOR FOR TESTABILITY

If necessary:

Refactor the JavaScript into reusable modules.

Separate:

UI
Data loading
Flashcard engine
Review manager
Search
Theme manager
Utility functions

Avoid tightly coupling logic to the DOM.

Business logic should be testable without rendering the UI.

DIRECTORY STRUCTURE

Generate:

tests/
    flashcard.test.js
    browse.test.js
    review.test.js
    search.test.js
    shuffle.test.js
    loader.test.js
    theme.test.js
    utils.test.js

Also generate any required configuration files.

UNIT TESTS
Data Loader

Verify:

✓ index.json loads correctly

✓ Lesson JSON loads correctly

✓ Invalid file handling

✓ Missing file handling

✓ Cached loading works

Flashcard Engine

Verify:

✓ Deck creation

✓ Multiple lessons merged correctly

✓ Fisher–Yates shuffle

✓ Restart preserves order

✓ Shuffle Again creates a different order

✓ Progress counter

✓ Previous

✓ Next

✓ End-of-deck detection

Goi Logic

Verify:

If sentence exists:

Front uses:

sentence

sentence_reading

Otherwise:

kanji

reading

Back:

Sentence English

Sentence Burmese

or

English

Burmese

depending on available data.

Kanji Logic

Verify:

Front:

Kanji

Back:

Reading

English

Browse Mode

Verify:

Cards display in book order.

Multiple lessons display correctly.

Empty fields are hidden.

Review Queue

Verify:

Add item

Remove item

Toggle item

Duplicate prevention

Persistence

Correct dataset separation

Goi review never contains Kanji.

Kanji review never contains Goi.

Search

Verify:

Japanese search

English search

Burmese search

Partial match

Case-insensitive search where applicable

Empty search

No results

Theme

Verify:

Light mode

Dark mode

localStorage persistence

System preference detection

Theme switching

Utility Functions

Verify:

Shuffle

Sorting

Normalization

Week parsing

Day parsing

ID parsing

MOCK DATA

Generate lightweight mock datasets for testing.

Do not modify production JSON.

Store under:

tests/mock-data/
TEST COVERAGE

Aim for at least:

90% statement coverage
90% branch coverage
90% function coverage

Generate a coverage report.

CONTINUOUS QUALITY

Add npm scripts (if using a test runner):

{
  "test": "...",
  "test:watch": "...",
  "coverage": "..."
}

If the project intentionally remains dependency-free for runtime, development dependencies for testing are acceptable.

REGRESSION TESTS

Specifically ensure these existing features continue to work:

✓ Browse Mode

✓ Flashcard Mode

✓ Review Queue

✓ Glassmorphism UI initialization (logic only, not visual appearance)

✓ Theme switching

✓ Lesson selection

✓ Multiple lesson selection

✓ Shuffle

✓ Restart

✓ Search

✓ Progress calculation

TEST DOCUMENTATION

Update the README with:

How to install test dependencies
How to run tests
How to generate a coverage report
How to add new tests when new features are implemented
VALIDATION

Before completing, ensure:

✓ All tests pass

✓ No existing functionality is broken

✓ No production JSON files were modified

✓ Coverage report generated

✓ Test suite is reproducible

✓ Clear error messages on test failures

FINAL OUTPUT

Generate:

Test configuration
Test files
Mock data
Coverage configuration
Updated README

Run the full test suite.

Provide a concise summary including:

Total tests
Passed
Failed
Coverage percentage

If any test fails, fix the issue before considering the implementation complete.