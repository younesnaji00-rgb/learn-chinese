---
name: ui-ux-rules
description: Concrete, numeric UI/UX rulebook merging 143 posts of the @designmotionhq Instagram account (UX Patterns, Design + Motion) with the book Refactoring UI (Wathan & Schoger) and the user's saved "front end design" reels (UX laws, AI-build workflows, a directory of design tools, component libraries and inspiration sites), with their conflicts already resolved. Use when building, reviewing or polishing any interface, when building UI with AI tools (Claude Code, Claude Design, component libraries), when looking for a design tool, effect or inspiration site - visual hierarchy, buttons, forms, inputs, tables, dashboards, charts, modals, sheets, toasts, menus, navigation, search, empty/loading/error/success states, mobile and touch, dark mode, typography, spacing, color palettes and shades, radius, shadows and depth, images and user uploads, gradients, motion timing, accessibility, UX copy - and whenever a screen looks generic or "AI-made". Gives exact values (px, ms, ratios, CSS) rather than taste.
---

# UI/UX rules

One rulebook built from several sources. Every rule is paraphrased, and the places where the
sources disagree are settled once, in **Conflicts**.

| Tag | Source |
|---|---|
| (none) | 143 short videos and carousels from instagram.com/designmotionhq (posts up to 2026-11-16) |
| `[RUI]` | *Refactoring UI* by Adam Wathan and Steve Schoger, read from a Bookey summary (2026-11-19) |
| `[SAVED]` | The user's Instagram saved collection "front end design": 24 posts from ~20 accounts (2026-11-25) |

Each rule here is the condensed version. The full rules are in `references/`:
- one file per topic for the Instagram posts, each section linking to its post;
- `references/refactoring-ui.md` for the book, organised by chapter;
- `references/saved-reels.md` for the saved collection: rules, AI-build workflows and a
  directory of tools and sites.

## How to use

1. **Building UI.** Apply the **Core rules** below by default. Then open the reference file
   for the component you are building (table below) and follow its specific numbers.
2. **Reviewing UI.** Run the **Pre-ship checklist** at the end. Then check the relevant
   reference files for the components on screen.
3. **When rules conflict**, follow **Conflicts**. Between designmotionhq posts, the newer
   ones (Oct-Nov 2026) win over the flashier early-2026 ones.
4. **The project's existing design system comes first.** These rules fill gaps and fix
   defects; they do not override deliberate brand decisions.

| Building... | Read |
|---|---|
| visual hierarchy, labels vs values, action hierarchy, color palettes and shades, depth, text over images, user uploads, finishing touches, starting a design from scratch | `references/refactoring-ui.md` |
| buttons, cards, modals, sheets, menus, toasts, tooltips, tabs, bulk actions on tables, sliders, avatars, badges, calendar, chat, kanban, tree, pricing | `references/components.md` |
| forms, validation, inputs, OTP, card number, password, settings, wizard, inline edit, double submit | `references/forms.md` |
| loading, skeletons, optimistic UI, errors, empty states, success, undo, autosave, uploads, permissions, copy-to-clipboard | `references/feedback-states.md` |
| spacing, grid, radius, shadows, type scale, fonts, dark mode, gradients, color systems, optical alignment | `references/layout-type-color.md` (and `refactoring-ui.md` chapters 3-6) |
| animation durations, easing, transitions, View Transitions | `references/motion.md` |
| nav patterns, breadcrumbs, command palette, shortcuts, onboarding, scroll restore | `references/navigation.md` |
| mobile layouts, touch targets, hover-on-touch, swipe, pull-to-refresh, tables on phones | `references/mobile-touch.md` |
| dashboards, KPI cards, charts, data tables, pagination, number formatting | `references/dashboards-data.md` |
| contrast, focus, keyboard, microcopy | `references/accessibility-copy.md` |
| a screen that looks generic / AI-generated | `references/ai-look.md` |
| modern CSS (:has, container queries, subgrid, anchor), design-system foundations, UX psychology, dark patterns | `references/css-systems-psychology.md` |
| UI with AI tools (Claude Code, Claude Design, copy-prompt components), a scroll-driven 3D hero, naming a visual style, finding a component library, effect, icon set or inspiration site | `references/saved-reels.md` |

## Core rules

### Process [RUI]
- **Start small.** Begin with one real feature, not the app shell. Get the hierarchy
  working in grayscale before adding color. Build the smallest useful version, use it, then
  iterate.
- **Pick a personality and keep it.** Choose it through the font, color, radius and tone
  of the copy, and apply it everywhere.
- **Decide the systems before designing**: sizes, weights, colors, spacing, shadows,
  radius. Then pick values from those systems.

### Hierarchy [RUI]
- **Hierarchy is what makes a UI look designed.** Build it with weight and color before
  size:
  - three text tones (dark, grey, light grey);
  - 2-3 weights, nothing under 400.
- **Emphasise by de-emphasising.** If the key element doesn't stand out, make its
  competitors quieter rather than making it bigger.
- **Labels are a last resort.**
  - Drop the label when the value explains itself (email, price).
  - Otherwise merge it into the value: "12 left in stock", not "In stock: 12".
  - If a label is still needed, make it smaller and lighter than the value.
- **Tags carry meaning, styling carries importance.** A page title can be small; the
  content leads.
- **Balance weight with contrast.** Solid icons next to text get a softer color. 1px lines
  need more contrast.
- **Action hierarchy.**
  - Primary: solid. Secondary: outline or low contrast. Tertiary: a link.
  - A destructive action that isn't the page's main job is styled as secondary. It turns
    bold red in the confirmation step.
- **Secondary text on a colored background** uses a hand-picked color of the background's
  hue, never grey and never white at partial opacity.

### Tokens and system
- **Tokens.** Every value comes from a token; never hand-type one-off values. Name colors by
  job (background, surface, text, muted, primary, success, danger), not by hue.
- **Spacing scale.**
  - Use multiples of 4 on a non-linear scale, e.g. 4, 8, 12, 16, 24, 32, 48, 64, 96, 128.
  - [RUI] Neighbouring steps differ by at least ~25%.
- **Grouping.** Group by proximity: related items close, unrelated far. Spacing does the
  grouping, not dividers. [RUI] The space between groups must be clearly bigger than the
  space inside a group.
- **White space [RUI].**
  - Start with too much space and remove it until it looks right.
  - Density, as in dashboards, is a deliberate choice, not a default.
  - Don't stretch to fill the screen: give content the width it needs (a form ~400-600px).
  - Design narrow first.
  - Fixed widths for sidebars and cards, flexible widths for the content area.
- **Type scale.**
  - Hand-pick whole-pixel sizes that roughly follow a 1.2-1.25 ratio from 16px,
    e.g. 12, 14, 16, 18, 20, 24, 30, 36, 48.
  - At most 4-5 sizes on one screen.
  - Font sizes in px or rem, never em [RUI].
  - 2-3 weights: 400 for reading, 600 for scanning, optionally 700.
  - Three text colors: primary, secondary, muted.
- **Line height.**
  - It shrinks as size grows: ~1.5 body, ~1.2 subheads, ~1.1 big headings.
  - [RUI] Long lines of small text need more, up to ~2.
  - [RUI] Mixed sizes on one line align on the baseline (`align-items: baseline`), not
    the center.
- **Tracking and measure.**
  - About -0.02em on large headings, 0 on body, +0.05em on small uppercase labels.
  - Measure 45-75 characters: set `max-width: ~60ch` on the text, not the container.
- **Alignment [RUI].** Left-align text. Center only blocks of 1-3 lines. Right-align
  numbers. Justify only with `hyphens: auto`.
- **Links [RUI].** Links in running text get color or an underline. Where most things are
  links (nav, cards, tables), use weight or a darker tone, and show the color on hover.
- **Radius.**
  - The scale follows element size: small 4, medium 8, large 16.
  - Nested corners are concentric: **inner radius = outer radius - padding** (borders
    count as padding).
  - Pills only for single-line elements.
  - No radius where an element touches a screen edge.
- **Tabular figures.** Use `font-variant-numeric: tabular-nums` for every number that is
  compared or changes: tables, prices, timers, counters, KPIs.
- **Fonts.**
  - Load the chosen webfont for real.
  - Pick a face that fits the product's world instead of the unthought default stack.
  - [RUI] The family needs 5+ weights. Use faces drawn for UI sizes for body text, and
    display faces only for headlines.

### Color
- **One accent**, used only where the user acts or must look; everything else is neutral.
  Red is reserved for destruction and real problems; color only the value that is off.
- **Build the full palette up front [RUI]:**
  - 8-10 greys;
  - the accent, plus at most one more brand color, each with 5-10 shades (~9 steps,
    100-900);
  - success, warning, danger and info colors, each with several shades.
  - For each color, pick the base (good as a button background), the darkest (text) and
    the lightest (tinted background), then fill the steps between by eye.
  - Never generate shades with `lighten()`, `darken()` or opacity.
- **Keep shades vivid [RUI].**
  - Raise saturation as lightness moves away from the middle.
  - To lighten, rotate the hue toward yellow, cyan or magenta; to darken, toward red,
    green or blue (e.g. darken yellow toward orange).
- **Tint the greys [RUI]** slightly cool or warm, with more saturation at the light and
  dark ends so the temperature stays even.
- **Write color tokens in OKLCH.** Think in hue, saturation and lightness (see Conflicts).
- **Contrast.**
  - Body text >= 4.5:1. Large text (24px, or 19px bold) >= 3:1.
  - Icons, input borders and focus rings >= 3:1. Placeholders >= 4.5:1.
  - Measure, don't eyeball.
  - Use solid grey tokens per theme, not black or white at partial opacity.
  - [RUI] When white text on a colored fill fails, flip it: dark text of that hue on a
    light tint of the color.
- **Never encode meaning by color alone**: add an icon, text or position.
- **Gradients.**
  - Interpolate in OKLCH: `linear-gradient(in oklch 90deg, ...)`.
  - Add a middle stop for far-apart hues.
  - Add faint grain on large dark gradients.
  - Keep stops close in lightness behind text.
  - In product UI, prefer no gradient at all.
- **Dark mode.**
  - Near-black background, not #000.
  - Elevation by lighter surfaces instead of shadows.
  - Off-white text, not pure white.
  - 1px borders of white at ~8% alpha.
  - Desaturate and lighten brand colors; dim photos to ~90%; drop text weight one step.

### Depth and shadows
- **Shadow system.**
  - One light source, from above (x = 0, y down).
  - Two or three elevation levels, each a tight contact layer plus a soft ambient layer
    with negative spread.
  - Shadows only on things that float (menus, popovers, modals, dragged items). Resting
    cards use a hairline border.
- **Shadow size = elevation [RUI].** Bigger and softer means closer: button < dropdown <
  modal.
  - Raise the shadow while an item is dragged; shrink it while a button is pressed.
  - As elevation grows, the tight contact layer fades.
- **Raised and inset cues [RUI], optional and subtle.**
  - Raised controls: a faint light top edge, `inset 0 1px 0 hsl(0 0% 100% / .15)`.
  - Inset controls (inputs, wells, switch tracks): a faint dark inner shadow at the top.
- **Flat depth [RUI].**
  - Lighter reads as closer, darker as recessed.
  - Overlap elements across section edges to create layers. Give an overlapping image a
    "gap" border in the background color.
- **Fewer borders [RUI].** Separate with space first, then with a background shift. A
  border is the last tool (see Conflicts).

### Images [RUI]
- **Real, good photography.** Never design around placeholders.
- **Text on photos** needs contrast that holds on every image: a semi-transparent overlay,
  lowered image contrast, a colorized image, or a soft text shadow (large blur, zero
  offset).
- **Everything has an intended size.**
  - Never upscale bitmaps or small icons. Put a 16-24px icon inside a larger tinted shape
    instead.
  - Redraw big icons in a simpler form for small sizes.
  - Take screenshots at a smaller viewport, or crop them, instead of shrinking them.
- **User uploads.**
  - Show them in fixed-ratio frames with `object-fit: cover`.
  - A light image on a light background gets `box-shadow: inset 0 0 0 1px hsl(0 0% 0% /
    .1)`, not a border.

### Components
- **Buttons.**
  - One primary per screen or area; others are ghost/outline or a text link.
  - The primary action commands attention by size, not only by color [USER]. Give it
    the most space in its area: its own full-width row (`grid-column: 1 / -1`), the large
    size (56px+ tall, 18px text), a verb + object label with a forward arrow ("Start lesson
    1 →"). Secondary actions sit smaller beside or below it. Never shrink it to the same
    size as its neighbours to fit a row of equal buttons, even in a compact or sticky bar.
  - The label names the action: "Create workspace", never "Submit".
  - At least 44px tap height.
  - Loading keeps the width, swaps the label for a spinner and ignores repeat clicks.
  - A visible `:focus-visible` ring; never a bare `outline: none`.
- **Avoid disabled submit buttons.** Keep the button live, validate on click, highlight the
  blocking fields and focus the first. If something must be disabled, say why next to it.
- **Destructive actions.**
  - Put the verb on the button ("Delete project" / "Keep project").
  - Never put them in the primary button's usual spot.
  - Prefer instant action plus an Undo toast (5-10s) over "Are you sure?".
  - Irreversible deletes go in a bordered danger zone at the bottom and need the resource
    name typed.
- **Cards.**
  - One entity, one destination. If clickable, clickable everywhere.
  - Never nest cards.
  - One media aspect ratio per grid.
  - Two buttons inside means it is a panel, not a card.
- **Overlays.**
  - A sheet when the page context is still needed; a modal for full-stop decisions.
  - Never stack modals or sheets.
  - Menus, tooltips and dropdowns flip at viewport edges and never clip.
  - Tooltips: 300ms delay, max ~300px wide, dismiss on leave, Escape or blur.
- **Toasts.**
  - Desktop bottom-right, mobile top, never centered.
  - Info ~4s, warning ~7s; errors persist.
  - Max 3 stacked; always dismissible; pause on hover.
- **Selection controls.**
  - A switch takes effect now; a checkbox takes effect on save.
  - Radios for up to 5 visible options, then a dropdown.
  - A segmented control for 2-4 exclusive views.
  - The whole row is the hit target. Parent checkboxes have a mixed state.
- **Supercharge the defaults [RUI]** before adding elements: icons instead of bullets,
  brand-color checkboxes and radios (`accent-color`), custom link underlines, large
  colored quote marks.
- **Rethink the standard forms [RUI]:**
  - dropdown items on two lines, with icons;
  - combined table cells (name over email);
  - important radio choices as selectable cards.

### Forms
- **Labels** sit above fields and stay visible. Placeholders only give examples ("Search
  by name, SKU or brand"), never act as labels.
- **Validation.**
  - Validate on blur. Once a field is in error, re-validate live and clear the error as
    soon as it is fixed.
  - Reserve space under fields so errors never move the submit button.
  - On submit, list the errors at the top and link to each field.
- **Errors** = color + icon + message, never a red border alone.
- **Input settings.**
  - At least 16px font on phones (iOS zooms otherwise).
  - The right `inputmode` and `autocomplete` per field: `inputmode="numeric"` for codes,
    never `type=number`; `autocomplete="one-time-code"`.
  - Never block paste.
- **Double submits.** Prevent them in the UI and with a server idempotency key; re-enable
  only when the request resolves.
- **The save model follows the blast radius.**
  - Toggles save instantly.
  - Identity and billing fields use an explicit save bar.
  - Autosave debounces (~800ms) and shows an honest status.

### Feedback and states
- **Design every state**: default, hover, focus, active, disabled, loading, empty, error,
  success, offline. A missing state reads as a bug.
- **Loading.**
  - Show nothing for the first ~300ms.
  - A skeleton when the shape is known: it matches the real layout and shimmers left to
    right.
  - A spinner for short unknown waits.
  - A progress bar with percent and time left when the wait is over 3s or measurable.
  - No layout shift when the data arrives.
- **Optimistic UI** for cheap, reversible actions (like, save, rename), with a visible
  rollback on failure. Never optimistic for money or irreversible actions.
- **Errors** name the problem and the way out (retry, fix, contact).
  - Inline for recoverable errors, a toast for transient ones, a modal only when nothing
    else works.
  - Human words, not "An error occurred".
- **Empty states teach**: one sentence plus one primary action.
  - Design first-run, no-results, filtered-out and error empties separately.
  - [RUI] An illustration is welcome. Hide filters, tabs and sort until there is content.
- **Success states** say exactly what happened ("Invoice sent to Northwind, due Oct 12")
  and offer the next step. Celebrate only rare milestones.

### Motion
- **Durations.** Feedback < 100ms; small UI 150-200ms; entrances 200-300ms; exits shorter
  than entrances; attention cues 500-800ms; list stagger ~50ms.
- **Easing.** Ease-out for entering, ease-in for leaving; never linear for UI movement. In
  dense productivity UI, keep transitions under ~150ms with no bounce or overshoot.
- **Origin.** Animate from where the user acted (View Transitions, shared element morphs).
  Respect `prefers-reduced-motion`.
- **Frequency of use** [SAVED]. The more often an action is used, the less it animates:
  rich motion for rare moments, little or none for actions done all day.
- **Respond within 400 ms** [SAVED] (Doherty). Past that, show progress in the control
  itself ("Download" → "Downloading…").

### Building with AI tools [SAVED]
- Never one-shot a whole site or screen. Work one section or component at a time, and plan
  for several polish passes.
- Fix the design system first (DESIGN.md, tokens, or a Claude Design system from the
  repo), then point every new screen at it.
- Start from something concrete, not a description: a screenshot or image mockup of the
  target, an established app's pattern (Mobbin), the brand's real assets.
- Take only one or two signature pieces from component libraries (21st.dev, Aceternity,
  Magic UI); the rest follows the system.
- Before rewriting AI-made UI, mark up what is wrong with it (spacing, radius, type
  sizes, gradients).

### Navigation and layout
- **Navigation patterns.**
  - Mobile: a bottom tab bar with 3-5 destinations; a hamburger only for secondary items.
  - Desktop: a persistent, collapsible sidebar.
  - A command palette (Cmd/Ctrl+K) is a power-user add-on, never the only path.
  - Breadcrumbs only past 2 levels.
- **Order and reach.** Most important items first and last (serial position). The primary
  action within thumb reach on mobile (Fitts).
- **State.** Restore the scroll position and list state on Back; put page and filter
  state in the URL.
- **Shortcuts.** Show them next to menu items and in tooltips.

### Mobile and touch
- **Touch targets.** 44x44pt on iOS, 48dp on Android; on the web at least 24px, aiming for
  44. Grow the hit area with padding, not the icon. Leave ~8px between small targets.
- **Hover.** Guard hover-only styles with `@media (hover: hover)`. Never hide a primary
  action behind hover.
- **Tables on phones.** Below their own width they become stacked cards (container query),
  keeping the key value in one fixed, tabular slot. No horizontal scroll for core data.
- **Fixed bottom bars** pad with `env(safe-area-inset-bottom)` and leave room under the
  content.

### Dashboards and data
- **KPIs.**
  - One primary metric big, a few secondary ones small.
  - Max 4 KPI cards per row.
  - Every delta names its period. Show the goal next to the value. Units go on the value.
- **Charts.**
  - Bar charts start at zero.
  - One highlighted series, the rest grey.
  - Label lines directly instead of using a legend.
  - More than ~5 series becomes a table.
  - Annotate spikes.
- **Tables.**
  - Numbers right-aligned and tabular, text left.
  - Hairline rows plus a hover state instead of zebra stripes.
  - Row heights 40/48/56. Sticky header and first column. A dash for empty cells.
  - Row actions appear on hover or focus (a kebab menu on touch).

### Copy
- **Specific over generic everywhere.** Buttons state the outcome, errors state the fix,
  empty states state the first step, success states state what happened.
- **No placeholder copy in shipped UI** ("Welcome back, Jordan 👋", "+12.5% from last
  month").

### Ethics (do not ship)
- Never ship: confirm-shaming, hidden fees revealed at checkout, cancel flows harder than
  signup, fake typing indicators or artificial delays, decoy pricing used to mislead,
  streak guilt.
- Show the full price up front and keep exit points (pagination, autoplay off).

## Conflicts (resolved)

### Between designmotionhq posts

| Topic | Older posts said | Use instead |
|---|---|---|
| Decoration | Glassmorphism, brand-tinted glows, gradient buttons, hover scale 1.05 with bounce, ripple | Product UI: flat accent, hairline borders, shadows only on overlays, subtle hover (a surface tint), no bounce. Keep the expressive recipes for marketing pages or playful brands only. |
| Gradient angle | 135deg, hues within 60 degrees | Fine for decoration, but the newer rule matters more: OKLCH interpolation and a middle stop; no gradients in product chrome. |
| Type ratio | Golden ratio 1.618 (16/26/42/68) | 1.2-1.25 for product UI; 1.618 only for editorial or display hierarchy. |
| Spacing base | 8px base; golden 8/13/21/34 | 4px grid (multiples of 4); 8 is the usual step. |
| Disabled submit | "Keep submit disabled until valid" | Keep it enabled, validate on click and focus the first error; if disabled, explain why inline. |
| Dark text | White at 87/60/38% opacity | The same lightness levels, but as solid color tokens per theme. |
| Pricing | Anchoring, decoy plan, "Save 40%" | One highlighted tier, "Most popular" on one tier only, savings shown in money, a list of what changes between tiers; no misleading decoys. |

### Refactoring UI vs designmotionhq

| Topic | Refactoring UI | designmotionhq | Use |
|---|---|---|---|
| Color format | HSL instead of hex | OKLCH for gradients | Think in hue, saturation and lightness, but write tokens in OKLCH (`oklch(62% 0.19 255)`). It keeps the same intuition and is perceptually even, while HSL's lightness is not (yellow and blue at the same L look very different). HSL is fine for a quick tweak. |
| Type scale | Hand-pick the sizes; ratios give fractional px | A 1.2-1.25 ratio, at most 4-5 sizes | Hand-pick whole-pixel sizes close to 1.2-1.25 (12, 14, 16, 18, 20, 24, 30, 36, 48). The scale can have ~9 steps; one screen uses 4-5. |
| Weights | 2-3 weights, from a family with 5+ (ideally 10) | Two weights, 400 and 600 | 2-3 weights in the UI (400, 600, maybe 700), from a family that has 5+. |
| Fonts | A neutral sans (Helvetica, system UI) is the safe choice | The unthought default stack reads as generic | A deliberately chosen, loaded neutral sans is fine; an unthought default stack is not. |
| Borders | Use fewer borders: a shadow, a background shift or space instead | Resting cards get a hairline border; shadows only on floating things | Space first, then a background shift. If a resting card still needs an edge, give it one hairline border. Shadows stay for floating or dragged things. Never border + shadow + tint on the same card. |
| Shadow levels | ~5 elevation levels; raised buttons with a lit top edge | 2-3 levels; flat product UI | 2-3 levels in product UI. The book's raised and inset cues are optional and subtle (top edge at most 15% white); skip them in flat systems. |
| Accent borders, decorated backgrounds | Accent bars on cards, nav and alerts; gradients, patterns and shapes behind sections | Flat product chrome, no gradients | One or two accent bars per screen (the active nav item, an alert, one featured card), never a colored side stripe on every card, which reads as generic. Decorate backgrounds on marketing pages only. |

### Saved reels vs the rest

| Topic | Saved reels | Use |
|---|---|---|
| Easing | Ease-in-out ("slow in, slow out") for everything | Keep the core rule: ease-out entering, ease-in leaving, no linear. Ease-in-out only for things that move from one on-screen spot to another. |
| Duration cap | Under 300 ms for all UI animation | Fine as a ceiling. Dense product UI stays under ~150 ms (core rule). |
| Expressive motion | Arcs, anticipation, follow-through, exaggerated success, perspective depth | Marketing pages, onboarding and rare celebratory moments only. Never on frequent actions in product UI (frequency-of-use rule). |
| Glassmorphism, liquid glass, neo-brutalism, claymorphism, 3D scroll heroes | Presented as styles to pick | References for marketing pages or a deliberate brand. Product chrome stays flat (see the first table). |
| Component libraries | Paste animated components and ship | One or two signature pieces per page, restyled to the project's tokens. A page made only of library parts looks generic. |

## Pre-ship checklist

- [ ] Hierarchy holds in grayscale. The key element wins because the others are quieter.
      Labels are quieter than values, or merged into them.
- [ ] One primary action per area; labels say the action; one accent color.
- [ ] The primary action is the biggest control in its area (own row, large size), even in
      compact layouts and sticky bars.
- [ ] Every value comes from tokens: 4px spacing scale, type scale, radius scale, 2-3
      shadow levels, shade ramps defined up front (no `lighten()`/`darken()`/opacity
      tints).
- [ ] The space between groups is clearly bigger than inside them; content is not
      stretched to fill wide screens.
- [ ] Nested radii are concentric; no radius against screen edges.
- [ ] Contrast measured (4.5:1 text, 3:1 large text, icons, borders, focus); no
      color-only meaning; secondary text on colored fills matches their hue.
- [ ] Visible `:focus-visible` rings; full keyboard path; Escape closes overlays and
      returns focus.
- [ ] Touch targets >= 44px; inputs >= 16px on mobile; safe-area insets on fixed bars.
- [ ] Loading, empty, error, success, disabled and offline states designed; no layout
      shift. Empty states hide controls that do nothing yet.
- [ ] Text over photos has a fixed-contrast treatment; no upscaled bitmaps or icons;
      uploads in fixed `object-fit: cover` frames.
- [ ] Destructive actions: a named verb, undo or type-to-confirm, never in the primary
      slot.
- [ ] Numbers tabular and right-aligned; charts start at zero; deltas name their period.
- [ ] Motion: feedback < 100ms, enter 200-300ms, exit shorter, no linear,
      reduced-motion respected.
- [ ] No generic AI tells: purple gradients, pastel icon tiles, identical cards, shadow +
      16px radius on everything, a colored side stripe on every card, gradient hero
      text, "Fast, secure, easy" icon trios, placeholder greetings.
