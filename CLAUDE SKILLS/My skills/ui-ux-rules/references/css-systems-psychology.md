# Modern CSS, design systems, psychology, ethics

Detailed rules, one section per source post (newest first). Source: instagram.com/designmotionhq, paraphrased. Where two posts disagree, prefer the newer one; SKILL.md lists the known conflicts.

### DdGkqx_t3vH - Modern CSS selectors (:has etc.)
URL: https://www.instagram.com/p/DdGkqx_t3vH/
Rules:
- Style a card from its own checkbox with the parent selector :has(:checked) instead of JS state.
- Use :has(:user-invalid) on a field so border, label and icon all react to browser validation; no change handler or error state needed.
- Use form:has(:user-invalid) to gray out the pay/submit button.
- Let layout follow the DOM: app:has(aside) adds the sidebar grid column, removing the sidebar collapses it.
- Quantity query: grid:has(:nth-child(5)) tightens all cards once a fifth arrives, no JS counting.
- body:has(dialog[open]) locks scroll and dims the page; closing restores everything with no cleanup effect.
- Supported in all browsers since 2023.
Anti-patterns: JS boolean props / effects to mirror state CSS can already see.
Code/values: :has(:checked), :has(:user-invalid), :has(aside), :has(:nth-child(5)), body:has(dialog[open])

### DbdABtaNMs0 - What happens behind a button click
URL: https://www.instagram.com/p/DbdABtaNMs0/
Rules:
- Do instant validation on the client (UX only); the backend must re-validate everything since client input is never trusted.
- Wrap order writes in one transaction (all or nothing).
- Repaint UI from the server response (truth), except cheap actions (like, favorite, rename) which can be optimistic and reconcile later.
- Money is never optimistic: payment earns the spinner.
Anti-patterns: optimistic UI for payments.

### DYUA2atNd01 - Peak-end rule
URL: https://www.instagram.com/p/DYUA2atNd01/
Rules:
- Users remember the peak moment and the ending, not the average; design deliberate peaks (aha moment, a delivery date that beats expectation, confetti at completion).
- One delight beats five neutral interactions.
- Protect the ending of a flow: a payment error at the end of a perfect onboarding is what gets remembered.
Anti-patterns: Flow that just stops with no completion moment; ending on an error.

### DYMd5WYNiJz - Zeigarnik effect
URL: https://www.instagram.com/p/DYMd5WYNiJz/
Rules:
- Show onboarding/profile progress with some items left incomplete (around 80%); unfinished tasks pull users back, 100% complete is forgotten.
- Use progress nudges only for outcomes users actually want, not chores (a 30% bar on a marketing email is friction).
Anti-patterns: Progress bars for tasks users do not care about.

### DXEXGAwDAWQ - 7 modern CSS features
URL: https://www.instagram.com/p/DXEXGAwDAWQ/
Rules:
- Prefer container queries over viewport media queries for component-level responsiveness.
- Use :has() for parent/state styling instead of JS toggles (e.g. disable submit styling with form:has(:invalid) button).
- Use subgrid so child elements align to parent grid tracks (equal-height cards).
- Use CSS View Transitions for page/element transitions instead of animation libraries.
- Use native CSS nesting instead of Sass.
- Use text-wrap: balance on headings and text-wrap: pretty on paragraphs to avoid orphan last words.
- Use anchor positioning for tooltips/popovers instead of Popper/Floating UI (experimental).
Anti-patterns: JS DOM traversal, flexbox equal-height hacks, manual br/nbsp hacks.
Code/values: .card-container { container-type: inline-size; } @container (min-width: 400px) { .card { grid-template-columns: 1fr 1fr; } } | .card:has(img) { grid-template-rows: 200px 1fr; } | form:has(:invalid) button { opacity: .5; pointer-events: none; } | .card { display: grid; grid-template-rows: subgrid; grid-row: span 3; } | @view-transition { navigation: auto; } .hero-image { view-transition-name: hero; } | h1,h2,h3 { text-wrap: balance; } p { text-wrap: pretty; } | .trigger { anchor-name: --tooltip; } .tooltip { position: fixed; position-anchor: --tooltip; top: anchor(bottom); left: anchor(center); }

### DXCMEljsw3w - Five design-system foundations
URL: https://www.instagram.com/p/DXCMEljsw3w/
Rules:
- Use semantic color names (background, surface, brand, success, error), not raw hex; build a 9-shade primary scale from one source of truth.
- Define a type scale (display, heading, body, small), each with size, weight, line height.
- Pick a 4px base unit; every margin, padding and gap is a multiple.
- Build components with all states: default, hover, active, focus, disabled.
- Motion: ease-out for enters, ease-in for exits, never block the user, max 300ms for interactions.
Anti-patterns: Raw hex everywhere; random font sizes.
Code/values: base unit 4px; 300ms max

### DW8147gjNon - 5 CSS mistakes
URL: https://www.instagram.com/p/DW8147gjNon/
Rules:
- Use min-height: 100dvh instead of height: 100% (percent height does nothing if parent has no height).
- Space siblings with flex/grid column + gap instead of margin-bottom on every element.
- Use fluid type with clamp() instead of stacked media queries for font sizes.
- Avoid z-index wars (9999/99999); create an isolated stacking context on the container with isolation: isolate and use small z-index values.
- Center with display: grid; place-items: center (or align-content: center), not absolute + translate(-50%,-50%).
- Bonus: use @layer base, components, utilities for specificity control instead of !important.
Anti-patterns: height:100% without parent height; margin-bottom + :last-child reset; z-index escalation; absolute centering.
Code/values: .container { min-height: 100dvh; } | .grid { display:flex; flex-direction:column; gap:24px; } | h1 { font-size: clamp(1.5rem, 4vw, 3rem); } | .modal { isolation: isolate; z-index: 1; } | .center { display:grid; place-items:center; } | @layer base, components, utilities;

### DW3pUsiDMKp - 6 CSS one-liners replacing JS
URL: https://www.instagram.com/p/DW3pUsiDMKp/
Rules:
- Smooth scroll: html { scroll-behavior: smooth; } instead of scrollTo.
- Dark mode via @media (prefers-color-scheme: dark) redefining CSS variables instead of matchMedia JS.
- Truncate text with white-space: nowrap; overflow: hidden; text-overflow: ellipsis.
- Sticky header: nav { position: sticky; top: 0; }.
- Scroll snap: container scroll-snap-type: x mandatory; items scroll-snap-align: start.
- Use system accent colors: button { background: AccentColor; color: AccentColorText; }.
Anti-patterns: scroll listeners, IntersectionObserver, string slicing for these jobs.
Code/values: @media (prefers-color-scheme: dark) { :root { --bg: #0a0a0f; --text: #f0f0f5; } } | .truncate { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } | .container { scroll-snap-type: x mandatory; } .item { scroll-snap-align: start; }

### DVC2fsoiEFC - Building a design system
URL: https://www.instagram.com/p/DVC2fsoiEFC/
Rules:
- Color: build palettes from one hue varying lightness (monochromatic), two opposites (complementary), or three neighbors (analogous).
- Type: use a modular scale (fixed ratio per step) with one font family and four roles: display, heading, body, caption.
- Spacing: one base unit of 8px; scale 8, 16, 24, 40 and beyond; apply to every gap and padding.
- Define tokens (color, type, spacing, radius) as atoms; atoms -> components (button) -> composites (card).
Anti-patterns: Random font sizes and random spacing.
Code/values: 8, 16, 24, 40 spacing steps

### DUOL_xpDA9C - Dark patterns: infinite engagement
URL: https://www.instagram.com/p/DUOL_xpDA9C/
Rules:
- Awareness (what to avoid when designing ethically): pull-to-refresh mimics slot-machine variable reward; infinite scroll removes natural stop points; autoplay removes the pause that lets users decide to leave.
- Provide natural exit points (pagination/"load more", autoplay off or countdown) where user wellbeing matters.
Anti-patterns: Infinite scroll, zero-gap autoplay, slot-machine refresh.

### DUMdRsmjMWI - Dark psychology patterns in apps
URL: https://www.instagram.com/p/DUMdRsmjMWI/
Rules:
- Awareness list of manipulative patterns: variable rewards, Zeigarnik effect (unfinished progress bars/tasks pull users back), loss aversion (streaks), social reciprocity (like-back notifications).
- Use progress indicators and streaks honestly; do not weaponize loss or obligation.
Anti-patterns: Streak guilt, engineered reciprocity hooks.
