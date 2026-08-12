VERSION 2.0 — UI/UX REFACTOR, BUG FIXES & REDEPLOY

The application already works.

Do NOT rewrite it from scratch.

Refactor and improve the existing project.

Preserve the current architecture whenever practical.

Do not modify the JSON datasets.

The existing datasets under:

data/
    goi/
    kanji/

must continue to work without modification.

After all improvements are complete, redeploy the application.

CRITICAL BUG FIX
Flashcard Back Content Rendering Bug

The flip animation itself is working.

The problem is that the content that belongs on the back side of the flashcard is not being rendered on the card.

Instead, it is incorrectly appearing inside or behind the bottom control button area.

The flashcard back is therefore blank.

Fix this rendering bug.

The answer content must be rendered inside the back face of the flashcard itself.

Nothing belonging to the flashcard should ever appear inside the navigation buttons.

Correct behavior:

Front:

大学を出る

だいがくをでる

↓

User clicks card

↓

Back:

English

graduate from university

Burmese

တက္ကသိုလ်ကို ဘွဲ့ရသည်

The card back must contain the answer.

The bottom buttons must only contain buttons.

Never render flashcard content inside the controls.

NEW UI DESIGN

Redesign the application using an Apple Human Interface inspired design.

Goals:

Glassmorphism
Frosted glass panels
Rounded corners
Large spacing
Beautiful typography
Soft shadows
Blur backgrounds
Smooth transitions
Premium appearance

Avoid bright colors.

Focus on readability.

LIGHT / DARK MODE

Add a theme switch.

Requirements:

Dark mode
Light mode
Remember preference using localStorage
Use prefers-color-scheme for first visit
Smooth transition between themes

Every component must support both themes.

LAYOUT REDESIGN

Current layout wastes too much space.

Redesign using a sidebar layout.

Desktop:

Sidebar | Main Content

Sidebar:

Dataset selector
Mode selector
Week selector
Lesson selector

Main area:

Browse or Flashcards.

Mobile:

Sidebar becomes collapsible.

BROWSE MODE REDESIGN

The current implementation displays one vocabulary card at a time.

Replace this completely.

Browse mode should display the entire selected lesson.

Every vocabulary entry becomes its own glass card.

Example:

Week 2 Day 3

┌──────────────────────────┐
冷蔵庫
れいぞうこ

refrigerator

ရေခဲသေတ္တာ
└──────────────────────────┘

┌──────────────────────────┐
電子レンジ
でんしレンジ

microwave

မိုက်ခရိုဝေ့ဖ်
└──────────────────────────┘

...

Use a responsive grid.

Desktop:

3–5 columns.

Tablet:

2 columns.

Mobile:

1 column.

Goi Browse Cards

Display every non-empty field.

Show:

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

Hide empty fields.

Kanji Browse Cards

Display:

Kanji

Reading

English

FLASHCARD MODE

Keep one flashcard visible.

Center the flashcard.

Reduce the card size slightly compared to the current version.

Improve spacing.

Goi Flashcard Front

If sentence exists:

Front:

sentence

sentence_reading

Otherwise:

kanji

reading

Goi Flashcard Back

If sentence exists:

Show:

English

Sentence English

Burmese

Sentence Burmese

Otherwise:

English

Burmese

Render this inside the card back, not outside the card.

Kanji Flashcard

Front:

Kanji only

Back:

Reading

English

Render the back content inside the card.

FLASHCARD CONTROLS

Buttons:

Previous

Next

Restart

Shuffle Again

Back to Lessons

Rules:

Previous disabled on first card.

Next disabled on last card.

Restart keeps current shuffle.

Shuffle Again reshuffles only the currently selected lessons.

Lesson selection must remain unchanged.

LESSON SELECTION

Improve usability.

Display:

Week 1

▼

☐ Day 1

☐ Day 2

☐ Day 3

...

Support:

Select entire week

Clear week

Select all lessons

Clear all lessons

Selections persist when switching between Browse and Flashcards.

SEARCH

Add instant search.

Search by:

Japanese

English

Burmese

Filter Browse mode immediately while typing.

PROGRESS

Display:

Week 3 Day 2

Card 18 / 96

18%

Add:

Animated progress bar.

KEYBOARD SHORTCUTS

Space

Flip card

Right Arrow

Next card

Left Arrow

Previous card

R

Restart

S

Shuffle Again

Esc

Return to lesson selection

PERFORMANCE

Cache loaded lesson JSON files.

Avoid duplicate fetch requests.

Use lazy loading where appropriate.

ACCESSIBILITY

Maintain keyboard navigation.

Use sufficient color contrast in both themes.

Ensure readable font sizes.

DEPLOYMENT

The project must remain a static website.

Generate or update:

netlify.toml
_redirects
README.md

If Netlify CLI is already installed and authenticated:

Redeploy automatically.

Return the production URL.

If deployment is not possible because the CLI is unavailable or unauthenticated:

Do not ask for credentials.

Instead provide the exact commands required.

VALIDATION

Before finishing verify:

✓ Flashcard back content renders correctly inside the card
✓ No flashcard content appears in the control button area
✓ Browse mode displays an entire lesson as a responsive grid
✓ Goi works correctly
✓ Kanji works correctly
✓ Multiple lesson selection works
✓ Shuffle works
✓ Restart works
✓ Previous/Next work
✓ Search works
✓ Theme switching works
✓ Progress bar works
✓ Responsive layout works
✓ JSON loading works
✓ Relative paths only
✓ UTF-8 encoding
✓ Offline compatible
✓ Netlify compatible
✓ GitHub Pages compatible
✓ Cloudflare Pages compatible
FINAL OUTPUT

Refactor the existing project into a polished Version 2.0 study application.

Do not rewrite from scratch unless absolutely necessary.

Keep the existing JSON data format unchanged.

After completing all improvements, validate the application and redeploy it if the local Netlify environment is already authenticated.