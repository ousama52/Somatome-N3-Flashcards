I actually wouldn't implement this as "favorites." I'd implement it as a **Review Queue (Spaced Review List)**. The UI can still use a ⭐ icon, but internally it's a persistent review list. That makes it easier to extend later (e.g., add Easy/Hard, spaced repetition, due dates) without changing the architecture.

I'd give Claude Code a prompt like this:

---

# VERSION 2.1 — Review Queue (⭐ Need to Review)

The current application is working correctly.

Do **NOT** rewrite the project.

Do **NOT** change the existing JSON datasets.

Implement this as an additional feature using the existing architecture.

The review list must work for both:

* Goi Vocabulary
* Kanji

Each dataset maintains its own independent review list.

Never mix Goi and Kanji review items.

---

# FEATURE GOAL

Sometimes I cannot remember a vocabulary item.

While studying, I want to mark it with a ⭐.

Later I want to study **only** those marked vocabulary items.

Think of this as a personal "Need to Review" list.

---

# REVIEW STORAGE

Do NOT modify any JSON files.

Store review data using **localStorage**.

Example structure:

```javascript
{
  "goi": [
    "goi_w01_d01_001",
    "goi_w03_d02_014"
  ],
  "kanji": [
    "kanji_w01_d05_007",
    "kanji_w04_d03_019"
  ]
}
```

The review list must persist between browser sessions.

---

# STAR BUTTON

Every vocabulary item should have a ⭐ button.

## Browse Mode

Every vocabulary card has a star icon.

Top-right corner.

Example:

```
┌───────────────────────────┐
⭐

冷蔵庫
れいぞうこ

refrigerator
ရေခဲသေတ္တာ

└───────────────────────────┘
```

Clicking the star:

* If not starred → Add to Review Queue
* If already starred → Remove from Review Queue

The icon should immediately update.

---

## Flashcard Mode

Every flashcard also has a ⭐ button.

Position:

Top-right corner of the flashcard.

Clicking it adds/removes the current vocabulary from the Review Queue.

The flashcard should not flip when the star is clicked.

Only clicking the card body flips the card.

---

# NEW TAB

Add a new main navigation tab.

Current:

```
Browse

Flashcards
```

New:

```
Browse

Flashcards

⭐ Need to Review
```

---

# REVIEW PAGE

The Review page behaves exactly like the normal application.

But it only loads starred vocabulary.

---

## Review Dataset

The current dataset selector still applies.

If:

Goi selected

only Goi review items appear.

If:

Kanji selected

only Kanji review items appear.

Never mix datasets.

---

# REVIEW MODES

Inside Review, provide two sub-modes.

## Browse Review

Display every starred vocabulary.

Exactly the same layout as Browse Mode.

Responsive grid.

Only starred items appear.

---

## Flashcard Review

Exactly the same behavior as Flashcard Mode.

But only starred vocabulary is used to build the deck.

The flashcard engine should reuse the existing implementation.

Do not duplicate code.

---

# REVIEW SHUFFLE

Support:

Shuffle Again

Restart

Previous

Next

Exactly the same as normal flashcards.

---

# EMPTY REVIEW LIST

If there are no starred vocabulary items:

Show a friendly empty state.

Example:

```
⭐ No Review Items Yet

While studying, click the ⭐ icon to add vocabulary that you want to review later.

Once you star vocabulary, it will appear here automatically.
```

Provide a button:

```
Go Study
```

---

# STAR VISUAL DESIGN

Use:

Filled Star

⭐

when the vocabulary is in the review list.

Use:

Outline Star

☆

when it is not.

Animate the transition.

---

# REVIEW COUNTS

Show the number of review items.

Example:

```
Need to Review (37)
```

Update immediately.

---

# FILTERS

Inside Review Mode add:

```
All Review Items

Week 1

Week 2

Week 3

...
```

This allows reviewing only the starred vocabulary from a specific week.

---

# SEARCH

Search only inside the review list.

Support:

Japanese

English

Burmese

Instant filtering.

---

# REMOVE FROM REVIEW

Users can remove a vocabulary item by:

* Clicking the filled ⭐
* Removing it from Browse
* Removing it from Flashcards
* Removing it from Review Browse
* Removing it from Review Flashcards

All views must remain synchronized immediately.

---

# SYNCHRONIZATION

The review list is global for the current dataset.

Example:

Star a vocabulary in Flashcards.

↓

Immediately appears in Review Browse.

↓

Remove it there.

↓

The Flashcard star becomes unfilled.

No page refresh required.

---

# PERFORMANCE

Never load all lesson files unnecessarily.

When Review opens:

Read localStorage.

Determine which lessons contain starred vocabulary.

Load only those lesson JSON files.

Cache lesson files that have already been loaded.

---

# ARCHITECTURE

Implement one reusable Review Manager.

Suggested API:

```javascript
ReviewManager

add(id)

remove(id)

toggle(id)

has(id)

count(dataset)

getAll(dataset)

save()

load()
```

Do not scatter localStorage logic throughout the application.

---

# UI REQUIREMENTS

The new feature must match the existing design.

Glassmorphism

Light Mode

Dark Mode

Responsive

Keyboard accessible

---

# KEYBOARD SHORTCUT

Optional:

Press **F** while viewing a flashcard.

Toggle ⭐ Review status.

---

# VALIDATION

Before finishing verify:

* ✓ Review list persists after refresh
* ✓ Review list persists after closing browser
* ✓ Goi and Kanji review lists are separate
* ✓ No JSON files modified
* ✓ Browse star works
* ✓ Flashcard star works
* ✓ Review Browse works
* ✓ Review Flashcards works
* ✓ Shuffle works
* ✓ Restart works
* ✓ Search works
* ✓ Week filter works
* ✓ Review count updates immediately
* ✓ Filled/outline star updates immediately
* ✓ No duplicate review items
* ✓ Performance remains good
* ✓ Existing functionality remains unchanged

---

# FINAL REQUIREMENT

This feature should feel like a natural extension of the application, not a separate tool.

The Review Queue should become a dedicated study mode where I can repeatedly practice only the vocabulary and kanji that I personally marked as difficult, while preserving the existing Browse and Flashcard experiences for full lessons.
