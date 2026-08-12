VERSION 2.2 — Premium Glassmorphism Background & UI Polish

The application is already working correctly.

Do NOT rewrite the project.

Do NOT change the JSON datasets.

Implement the following UI improvements while preserving all existing functionality.

The goal is to make the application feel like a premium macOS/iPadOS/iOS application with authentic glassmorphism.

DESIGN GOAL

The current UI uses translucent panels but does not actually feel like glass.

The reason is that there is almost no visual information behind the glass surfaces.

Real glassmorphism requires:

background depth
layered colors
blurred objects
subtle gradients
movement
lighting

Without these, transparent panels simply look like semi-transparent boxes.

Redesign the background and supporting UI so every glass panel has beautiful content behind it.

DYNAMIC GLASS BACKGROUND

Create a full-screen animated background.

Do NOT use image files.

Do NOT use canvas libraries.

Use only CSS and Vanilla JavaScript.

The background should consist of multiple blurred floating gradient blobs.

Example characteristics:

6–10 floating gradient circles
Different sizes
Different opacity
Different colors
Heavy blur
Very slow movement
Organic motion
Soft edges

Example colors:

Blue

Purple

Cyan

Mint

Pink

White

The colors should softly overlap.

Movement should be extremely slow.

The background should never distract from studying.

ANIMATION

Animate the blobs using CSS transforms.

Movement should be continuous.

Very slow.

No sudden jumps.

Different speeds.

Different directions.

Example:

drifting
floating
breathing
expanding
shrinking slightly

The animation should feel alive but relaxing.

LIGHT MODE BACKGROUND

Use:

white
soft blue
pale cyan
light mint
pale lavender

Very airy.

Very clean.

Inspired by:

iOS

visionOS

macOS Sonoma

DARK MODE BACKGROUND

Use:

Deep navy

Dark blue

Purple

Teal

Dark cyan

Very subtle glow.

Never use pure black.

Maintain excellent readability.

GLASS PANELS

Improve every glass surface.

Increase realism.

Requirements:

Backdrop blur

Glass border

Inner highlight

Outer shadow

Soft reflections

Proper transparency

Rounded corners

Slight saturation

Do NOT overdo transparency.

Maintain text readability.

DEPTH

The application should have multiple visual layers.

Example:

Background blobs

↓

Glass sidebar

↓

Glass header

↓

Glass vocabulary cards

↓

Glass buttons

↓

Text

Each layer should have appropriate elevation.

BEAUTIFUL SCROLLBARS

The current desktop scrollbar is the browser default and looks unfinished.

Replace it with a custom scrollbar.

Requirements:

Rounded.

Thin.

Modern.

Glass inspired.

Works in:

Chrome

Edge

Firefox (where supported)

Scrollbar should match:

Light mode

Dark mode

Hover effect.

Smooth appearance.

Example:

Track:

Very light translucent.

Thumb:

Glass gradient.

Hover:

Slight glow.

INTERNAL SCROLL AREAS

Every scrollable area should receive the same scrollbar style.

Examples:

Sidebar

Lesson list

Review list

Search results

Any overflow containers

Maintain consistency.

SCROLL SHADOWS

Improve scrolling feedback.

When content is scrollable:

Display subtle fade shadows at the top and bottom.

These should disappear when the user reaches the beginning or end.

This makes the interface feel more premium.

GLASS BUTTONS

Improve all buttons.

Use:

Glass background

Hover blur

Soft highlight

Shadow

Gentle scaling

Pressed animation

Buttons should feel tactile.

GLASS INPUTS

Improve:

Search bar

Lesson filters

Selectors

Theme switch

Use matching glass style.

HOVER EFFECTS

Vocabulary cards

Sidebar items

Buttons

Flashcards

Should all have subtle hover effects.

Examples:

Slight lift

Soft glow

Scale 1.02

Shadow adjustment

Never use exaggerated animation.

MICRO ANIMATIONS

Improve interactions.

Examples:

Theme switch

Tab switching

Lesson expansion

Card loading

Review star toggle

Flashcard flip

Selection highlight

Animations should be smooth and fast.

PERFORMANCE

Do NOT sacrifice performance.

Requirements:

Maintain 60 FPS where possible.

Use CSS transforms instead of layout changes.

Avoid unnecessary repaints.

Do not create hundreds of animated elements.

Limit floating blobs to approximately 6–10.

Use GPU-accelerated properties whenever possible.

ACCESSIBILITY

Respect:

prefers-reduced-motion

If enabled:

Disable background animation.

Keep static gradient blobs.

Do not remove the glass effect.

RESPONSIVENESS

Desktop

Tablet

Mobile

All layouts should retain the animated background and glass effects.

Scrollbars should remain usable on desktop.

Touch scrolling should remain smooth on mobile.

BROWSER SUPPORT

Ensure compatibility with modern versions of:

Chrome

Edge

Safari

Firefox (graceful degradation where necessary)

VALIDATION

Before completing, verify:

✓ Background animation works smoothly

✓ No image assets used

✓ CSS-only animated blobs

✓ Light mode looks premium

✓ Dark mode looks premium

✓ Glass panels show realistic blur

✓ Glass buttons are consistent

✓ Glass cards are consistent

✓ Custom scrollbars replace browser defaults

✓ Internal scrollbars are styled

✓ Scroll shadows work correctly

✓ 60 FPS maintained where practical

✓ No impact on existing functionality

✓ Browse mode still works

✓ Flashcards still work

✓ Review Queue still works

✓ Responsive layout maintained

✓ Offline compatible

FINAL GOAL

The application should feel like a polished, premium native study application inspired by Apple's Human Interface Guidelines.

The user should immediately notice:

Authentic glassmorphism with visible depth
Beautiful animated background behind glass surfaces
Elegant custom scrollbars
Smooth, subtle animations
A calm, distraction-free environment optimized for long study sessions

Do not modify the study logic or data model. Focus only on elevating the visual quality and interaction polish while preserving all existing functionality.