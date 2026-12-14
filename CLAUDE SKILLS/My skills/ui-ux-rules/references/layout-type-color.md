# Layout, spacing, typography, color

Detailed rules, one section per source post (newest first). Source: instagram.com/designmotionhq, paraphrased. Where two posts disagree, prefer the newer one; SKILL.md lists the known conflicts.

### Dfo5hiMh_e- - Gradients that stay vivid
URL: https://www.instagram.com/p/Dfo5hiMh_e-/
Rules:
- Interpolate gradients in OKLCH (CSS: `in oklch`) - the default RGB mix turns opposite-hue gradients (blue to yellow) muddy grey in the middle.
- Add an explicit middle stop so you choose the in-between color.
- Opposite hues need both OKLCH and a middle stop; neighboring hues blend fine.
- On big dark gradients add a faint noise/grain layer to hide banding.
- Behind text, keep stops close in lightness so all text stays readable.
Anti-patterns: straight sRGB blue-to-yellow with gray middle; banded dark gradients.
Code/values: linear-gradient(in oklch, ...) (clause named, not shown verbatim)

### DfmTDE1B6uX - Five design tokens
URL: https://www.instagram.com/p/DfmTDE1B6uX/
Rules:
- Color roles named by job, not hue: background, surface, text, muted, primary; swapping roles gives light/dark mode.
- Spacing: every gap a multiple of 4 (4, 8, 16, 24).
- Type: choose four sizes and never use one in between.
- Radius: nested corners follow outer radius = inner radius + padding.
- Shadows: two levels only; small for cards, large for anything that floats.
- Never type values by hand; every value comes from a token.
Anti-patterns: hand-typed one-off values.
Code/values: outer radius = inner radius + padding; spacing 4/8/16/24

### DfjxqzkCrUI - Type on a grid
URL: https://www.instagram.com/p/DfjxqzkCrUI/
Rules:
- One modular scale: 16px base, ratio 1.2.
- Line height shrinks as size grows: about 1.5, 1.2, 1.1.
- Big headings get tighter tracking; all-caps labels get looser tracking.
- Keep line length at 45-75 characters.
Anti-patterns: random font sizes.
Code/values: 16px base, 1.2 ratio, line-height 1.5/1.2/1.1, 45-75ch

### DfRucYFjrac - Type looks designed: four numbers
URL: https://www.instagram.com/p/DfRucYFjrac/
Rules:
- One scale ratio for all sizes: 1.25 from a 16px base.
- Line height shrinks as size grows: 1.5 body, 1.1 big headings.
- Tracking by role: -0.02em big headings, 0 body, +0.05em small caps labels.
- Cap line length with `max-width: 50ch` (about 70 characters in their font).
Anti-patterns: typed-looking text with arbitrary sizes and default tracking.
Code/values: 1.25 ratio; 16px base; line-height 1.5/1.1; letter-spacing -0.02em / 0 / +0.05em; 50ch

### DfPJo9UBJ7D - Pick a non-default font
URL: https://www.instagram.com/p/DfPJo9UBJ7D/
Rules:
- Choose a typeface from the product's world (a repair shop should not sound like a bank), e.g. a sturdy warm face for bike repair.
- Actually load the font (webfont) so every visitor gets it; otherwise the fallback ships while your machine hides it because it is installed locally.
- Use one family in two weights and build hierarchy from size and weight; each key item gets its own step.
Anti-patterns: default font stack that looks like a starter template; font only installed locally.

### DfHbP9Nh2lx - Font choice for dashboards
URL: https://www.instagram.com/p/DfHbP9Nh2lx/
Rules:
- Inter is a safe, full-weight, tabular-figure default but reads generic; swap for character when it matters.
- Geist (+ Geist Mono for IDs/code): tighter, technical.
- IBM Plex Sans: distinct letterforms, holds up in dense enterprise tables at small sizes.
- Manrope: rounder and friendlier, suits consumer apps like budgeting/fitness.
- Satoshi: geometric, premium landing-page feel; free for commercial use but files cannot be redistributed.
- Check that table digits are tabular, otherwise columns wobble when values change.
Anti-patterns: proportional digits in tables.

### De_s4pZCuJk - Optical alignment
URL: https://www.instagram.com/p/De_s4pZCuJk/
Rules:
- Play triangle: offset it right by 1/6 of its width from the box center.
- Circles need about 11% more size than squares to look equal (20 vs 18).
- Check icons against the cap height of their label and nudge in em.
- Use tabular figures so changing numbers don't jitter.
Anti-patterns: mathematically centered play icons and mismatched circle/square sizes.
Code/values: 1/6 width offset; circle 20 vs square 18

### Ddi_Dt3NDT6 - Pricing page tells
URL: https://www.instagram.com/p/Ddi_Dt3NDT6/
Rules:
- Highlight only one tier (lift the middle, others step back).
- "Most popular" badge on one tier only; the rest get nothing.
- List what changes between tiers ("Everything in Starter plus...", 3 lines), not 12 repeated checkmarks.
- One primary button: filled on the recommended tier, outlined on others; no gradient buttons on all three.
- Annual toggle shows savings in money ("$98 off") not percent; keep monthly price struck through.
Anti-patterns: three identical tiers, badges on all, 12 checks each, gradient buttons.

### Ddd04e2tQWx - Typography system
URL: https://www.instagram.com/p/Ddd04e2tQWx/
Rules:
- Max five sizes on one ratio of 1.25; no hand-picked pixels.
- Three text colors: primary, secondary, muted. Color ranks within a line, size ranks between blocks.
- Two weights only: 400 (reading) and 600 (scanning).
- Line height opposite to size: 1.1 for headings, 1.5 for body.
- Letter spacing: -2% above 24px; small uppercase labels +5%.
- Body measure 45-75 characters per line; cap the text measure, not the container.
- Tabular figures for prices, timers, tables (font-variant-numeric: tabular-nums).
Anti-patterns: 11 sizes; same line-height everywhere; 1,400px-wide paragraphs.
Code/values: tabular-nums; ratio 1.25

### Dcx__07t8e5 - Border radius system
URL: https://www.instagram.com/p/Dcx__07t8e5/
Rules:
- Nested corners are concentric: inner radius = outer radius - padding (12 outer, 8 padding -> 4 inner).
- If the inner element instead needs to wrap around: outer = inner + gap (8 in, 10 out), e.g. a selection ring offset 2px out.
- Radius scale follows size: small 4, medium 8, large 16; use one scale everywhere.
- Full radius (pill) only for single-line things (chips, avatars, toggles); multi-line cards get a real number so corners don't swallow content.
- Docked bottom sheet: round top corners only, bottom corners 0; no radius where an element touches an edge.
- Edge-to-edge image in a rounded card: let the card clip it; an inset image gets radius = card radius minus padding.
Anti-patterns: same radius inside and outside (inner corner bulges), square image corners poking through a rounded card.
Code/values: 4 / 8 / 16 scale; 12 - 8 = 4; 8 in -> 10 out

### DctFPo-tTQO - Dark mode done right
URL: https://www.instagram.com/p/DctFPo-tTQO/
Rules:
- Background near-black, not #000 (pure black kills depth and layering).
- Raise surfaces with lightness (higher elevation = lighter); shadows don't work on dark.
- Text: primary 87% white, secondary 60%, disabled 38%; avoid pure white (vibrates).
- Desaturate and lighten brand colors on dark surfaces (same hue) - saturated blue bleeds.
- Edges: 1px hairline of white at 8% alpha (alpha adapts as the surface lightens, not a fixed gray).
- Dim photos to ~90% brightness; give illustrations a dark variant instead of a filter.
Anti-patterns: pure black bg + pure white text; fixed gray borders; shadows for elevation on dark.
Code/values: text opacity 87/60/38%; border rgba(255,255,255,.08); image brightness 90%

### DcYX_cxNfOA - Number formatting
URL: https://www.instagram.com/p/DcYX_cxNfOA/
Rules:
- Turn on tabular figures (equal-width digits) so decimals line up in columns and live numbers don't jitter.
- Right-align numbers, left-align text - the eye compares magnitude by the last digit.
- Abbreviate large values (1K, 1M) and reveal full precision on hover.
- Show relative time for recent events ("2 hours ago"), absolute for old ones.
- Keep the currency symbol out of the number column; align the decimals.
Anti-patterns: proportional digits wobbling columns, raw values like 1432.
Code/values: font-variant-numeric: tabular-nums (implied)

### DbgqEnahoz6 - Ready for real data
URL: https://www.instagram.com/p/DbgqEnahoz6/
Rules:
- A flex child won't shrink below its text: set min-width: 0 on the child that should truncate so ellipsis fires.
- Truncate the middle for filenames and emails so extension/domain survive.
- Use tabular numbers for live-updating values so layout doesn't twitch.
- Long URLs/words: overflow-wrap: anywhere so they can't blow out the card.
Anti-patterns: name pushing the button off the card; end-truncating file names.
Code/values: min-width: 0; overflow-wrap: anywhere; tabular-nums

### DaAWS2btQac - Color picker design
URL: https://www.instagram.com/p/DaAWS2btQac/
Rules:
- Expose OKLCH (Lightness, Chroma, Hue) in pickers; changing one number gives a predictable shade.
- Remember recent swatches (last ~5) and allow saved palettes.
- Show a live contrast-ratio badge at pick time (red to green).
- Preview alpha on both light and dark backgrounds / checkerboard, not just white.
- Generate a tint/shade scale (~10 tokens) from one hue.
Anti-patterns: Hex-only pickers; checking contrast only in review.

### DW87CGQDKbY - Golden ratio
URL: https://www.instagram.com/p/DW87CGQDKbY/
Rules:
- Spacing scale: start at 8px and multiply by 1.618 (8, 13, 21, 34).
- Split layout 61.8% / 38.2%: content on the large side, actions on the small side.
- Type scale x1.618: body 16, subheading 26, heading 42, display 68.
Anti-patterns: Random padding.
Code/values: 1.618; 8/13/21/34px; 61.8:38.2; 16/26/42/68px

### DWrDNSNjFFC - Perfect gradient
URL: https://www.instagram.com/p/DWrDNSNjFFC/
Rules:
- Keep gradient hues within 60 degrees of each other (adjacent hues); 180 degrees apart clashes.
- Use 135 degree direction: 0 feels flat, 45/90 are plain, 135 adds depth.
- For rich backgrounds use mesh gradients with 3+ color points instead of 2-color linear gradients.
- Text gradients only on short statement text (headings); keep body text solid or it becomes unreadable.
Anti-patterns: Rainbow/clashing hue gradients; gradient on body text.
Code/values: 60 degrees hue range; 135deg angle

### DWUDebQs6B0 - Grid system
URL: https://www.instagram.com/p/DWUDebQs6B0/
Rules:
- Treat the 12-col grid as ratios: 4+8 for hierarchy, 6+6 for equal, 3+9 for one-sided.
- Reconfigure per breakpoint: 12 becomes 6, 6 becomes 4, 4 becomes 1.
- Gutter is a design choice: 8px tight/technical, 24px balanced, 40px editorial/luxurious.
- Break the grid intentionally (full-bleed hero, pull quote into margin) for contrast.
Anti-patterns: Content with no grid; defaulting gutters.
Code/values: gutters 8/24/40px

### DWRLx9zsJnx - Shadow and glow
URL: https://www.instagram.com/p/DWRLx9zsJnx/
Rules:
- Build elevation from three layers: tight contact shadow at base, soft elevation glow behind, subtle perspective shift.
- Tint the glow with the brand color (purple in a purple app, blue in fintech).
Anti-patterns: Flat card with no depth; untinted generic shadow.

### DWCB3g6DPfi - White space
URL: https://www.instagram.com/p/DWCB3g6DPfi/
Rules:
- Three types: micro (padding inside components), macro (margins between sections), active (large deliberate gaps drawing the eye).
- Double cramped spacing for a premium feel: card padding 16 -> 32px, gaps 8 -> 16px.
Anti-patterns: 16px padding with 8px gaps on a card.
Code/values: 32px padding / 16px gap

### DWHMCjKDKea - Proximity
URL: https://www.instagram.com/p/DWHMCjKDKea/
Rules:
- Related items close, unrelated far; group by function (navigation, actions, settings) instead of equal spacing.
- In forms, keep name/email together and separate the card-number section with more space; no dividers needed.
- Group sidebar links by category with larger gaps between groups.
Anti-patterns: Evenly spaced toolbar/sidebar items.

### DVw9eAhCocG - 5 visual hierarchy rules
URL: https://www.instagram.com/p/DVw9eAhCocG/
Rules:
- Size: the eye goes to the biggest element first; make the headline about 2x the body size, and size steps clear (caption < body < heading < display).
- Size: keep body text modest (about 20% emphasis step only, not shouted) so the headline dominates.
- Color: pick one accent color and use it only where you want attention (buttons, links, key figures); everything else stays neutral/gray.
- Contrast: bigger difference = stronger signal; make important items high contrast (bold 800 white on dark, filled primary button) and secondary ones low (light 300 gray #4a4a4a-ish, outlined button).
- Whitespace: generous padding around key elements; empty space is intentional emphasis, not waste.
- Typography weight: use 800 for headings, 400 for body, 300 for captions to set reading order.
Anti-patterns: Same content with no hierarchy (all text same size/weight/color); multiple colors competing for attention.
Code/values: weights 800 heading / 400 body / 300 caption; headline 2x size

### DVqncGUjLec - Optical corrections designers make
URL: https://www.instagram.com/p/DVqncGUjLec/
Rules:
- Center play-triangle icons on their visual centroid, shifting slightly right of the bounding-box center.
- Make a circle about 13% larger than a square to look equal in size (brain reads area, not pixels); likewise overshoot round/pointed shapes.
- Nested rounded corners: inner radius = outer radius - gap (padding), otherwise corners look pinched.
- Light text on dark appears heavier (irradiation): reduce font weight one step in dark mode.
- Text in buttons looks slightly low because CSS centers the full line box; nudge text up ~2px for optical centering.
Anti-patterns: Mathematically centered icons/text; same border radius on parent and nested child.
Code/values: inner radius = outer radius - gap; circle ~ +13%; text nudge 2px up

### DVLUTTWDHpz - 60:30:10 color rule
URL: https://www.instagram.com/p/DVLUTTWDHpz/
Rules:
- Use 60% dominant color: one dark base for backgrounds (e.g. #0f172a); it is just background.
- 30% secondary: same hue, slightly lighter (e.g. #1e293b) for cards, nav, containers.
- 10% accent: one bold warm contrasting color (e.g. #f59e0b) only for CTAs and key actions.
- Three colors, zero guesswork.
Anti-patterns: Many competing colors with no system.
Code/values: #0f172a (60% base), #1e293b (30% cards), #f59e0b (10% CTA)

### DUKBLjHCsS8 - Card spacing fixes
URL: https://www.instagram.com/p/DUKBLjHCsS8/
Rules:
- Increase card padding (example 8px -> 28px) so content pulls away from edges; reads as premium.
- Give each section (avatar, text, image, actions) its own space: gaps from 4px -> 18px.
- Line height 1.6 for body text instead of 1.1 (cramped).
- Spread icons and add final breathing room; spacing alone makes a card look designed.
Anti-patterns: 8px padding, 4px gaps, line-height 1.1.
Code/values: padding 28px; gap 18px; line-height 1.6

### DUJ5D2SCmDv - Color psychology tricks
URL: https://www.instagram.com/p/DUJ5D2SCmDv/
Rules:
- Simultaneous contrast: a color looks different depending on its surroundings; judge colors in context.
- Pop-out: if every button is loud nothing stands out; keep everything neutral/gray except one element to draw the eye.
- Color temperature carries meaning: red = danger/urgency, blue = safe/trust, green = go/confirm/success.
- Combine: high contrast for the primary button, one accent color, semantic color for action meaning.
Anti-patterns: Many equally loud buttons.
