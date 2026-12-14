# Accessibility and UX copy

Detailed rules, one section per source post (newest first). Source: instagram.com/designmotionhq, paraphrased. Where two posts disagree, prefer the newer one; SKILL.md lists the known conflicts.

### DfuDHh3h14c - Contrast ratios
URL: https://www.instagram.com/p/DfuDHh3h14c/
Rules:
- Body text contrast >= 4.5:1; large text (24px, or 19px bold) >= 3:1.
- Icons and input borders >= 3:1.
- Placeholder text >= 4.5:1 (it is still text).
- Use solid grey values per theme, not black at 50% opacity - because transparency changes contrast with every background.
- Text on images needs a dark scrim; check the ratio at the brightest spot.
- Disabled buttons and logos are exempt. Verify with a checker, not by eye (light grey on white is ~2:1).
Anti-patterns: pale grey text judged by eye; semi-transparent black for grey text.
Code/values: 4.5:1, 3:1, scale 1:1 to 21:1

### DahwAvbhOmx - Focus states and keyboard a11y
URL: https://www.instagram.com/p/DahwAvbhOmx/
Rules:
- Never remove outline without a replacement; focus ring = 2px, with offset, and contrast against every background it may sit on.
- Use :focus-visible so mouse clicks show no ring but keyboard Tab does.
- DOM order must match visual order; reordering with CSS makes Tab jump around.
- Modals trap focus (Tab cycles inside, wraps); Escape closes and returns focus to the opener button.
- Add a skip link as first focusable element, hidden until focused, to bypass long nav (e.g. 40 links).
Anti-patterns: outline: none with no replacement; CSS reordering that desyncs tab order.
Code/values: outline 2px + offset; :focus-visible

### DaU4BxwtF5N - Microcopy
URL: https://www.instagram.com/p/DaU4BxwtF5N/
Rules:
- Make the submit button label the payoff/promise ("Create my free account") not "Submit".
- Errors name the problem and hand over the fix ("That email's taken - log in?"); a detour sign, not a dead end.
- Empty states teach the first action: one button, one next step.
- Placeholders are not labels - they vanish on typing; use persistent labels.
- Write like a person: avoid "Operation failed"/"Invalid entry".
Anti-patterns: "Submit", "Invalid input", blank empty inbox, placeholder-as-label.

### DUJIy7pDNW7 - Dark patterns
URL: https://www.instagram.com/p/DUJIy7pDNW7/
Rules:
- Avoid confirm shaming: do not word the decline option to make users feel guilty.
- Avoid hidden costs: show total price including fees up front, not at checkout.
- Avoid roach motel: make cancelling as easy as signing up.
Anti-patterns: Confirm shaming, hidden fees, hard-to-cancel flows.
