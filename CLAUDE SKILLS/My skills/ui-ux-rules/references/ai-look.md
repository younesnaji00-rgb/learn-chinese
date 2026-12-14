# Avoiding the generic AI look

Detailed rules, one section per source post (newest first). Source: instagram.com/designmotionhq, paraphrased. Where two posts disagree, prefer the newer one; SKILL.md lists the known conflicts.

### Dc-4jNbtyJg - 5 fixes for AI-looking dashboards
URL: https://www.instagram.com/p/Dc-4jNbtyJg/
Rules:
- Do not use purple-to-blue gradients on headers, buttons, chart fills; use one flat accent so color carries meaning.
- Drop multicolor icon/pastel tiles (one color per card); the number itself is the hero. Four colors for four numbers is decoration.
- Build hierarchy: one large primary metric, three small secondary ones; not four identical cards with the same green badge.
- Use hairline borders and a tighter radius on smaller parts instead of 16px corners + drop shadow everywhere; shadow only on things that open above the page (menus, modals).
- Replace placeholder copy ("Welcome back Jordan" + wave, "+12.5% from last month") with specific copy: name the period, use tabular digits, use a sparkline instead of a delta badge.
Anti-patterns: gradients everywhere, pastel icon tiles, four identical cards, 16px radius + shadow on everything, placeholder greetings and shapeless stats.
Code/values: 16px radius (the wrong default)

### DfmUwMUBP4K - UX Engine 2.4 brand identity showreel
URL: https://www.instagram.com/p/DfmUwMUBP4K/
Rules:
- Derive typeface and color from the product's world (e.g. malt amber for a brewery, Archivo Expanded for a gym) rather than defaults.
- Use accent color only where the user has to act (e.g. the single reset button).
- Record these choices in a DESIGN.md and keep every screen on it; same rules work in light and dark.
Anti-patterns: generic template look across products.

### DdQ7QwqNLiY - Five AI-look tells on landing pages
URL: https://www.instagram.com/p/DdQ7QwqNLiY/
Rules:
- Hero headline: plain text stating what the product does and for whom (concrete outcome, e.g. "Close the month in one afternoon"); no gradient-text adjective slogans.
- Use a neutral background; put the only color on the product and the single primary button; no purple gradient blobs.
- One primary button per area; the second action becomes a text link with an arrow, not an equal-size button - because two equal buttons split the click.
- Social proof = one real quote with name, role and a measurable result with a unit; not "10,000+ users" with five gray unknown logos.
- Replace the generic 3-feature-card row (icon in circle, "Fast, secure, easy") with one product screenshot and three annotations pointing at real UI.
Anti-patterns: gradient-text hero, purple blob background, two equal CTAs, unverifiable "trusted by" row, icon-in-circle feature trio.

### DdLvXSsNLpr - Why Linear feels expensive
URL: https://www.instagram.com/p/DdLvXSsNLpr/
Rules:
- Dense type: 13px text, 32px rows, letter-spacing pulled in about 1% - twice the items per screen, density reads as competence.
- No shadows: 1px border at 8% white; build depth from three background values; hover changes surface value, not elevation.
- One accent color only (selected row and primary button); status is an icon, not a colored pill; everything else gray.
- Show the shortcut for every action (C create, Cmd+K search); hover feedback ~80ms, all transitions under 150ms, no bounce/overshoot.
- 4px grid; 16px icons centered on the text; labels left, numbers right, nothing centered.
Anti-patterns: decorative shadows, colored status pills, bouncy slow transitions, centered labels/numbers.
Code/values: 13px text / 32px rows; border 1px rgba(255,255,255,.08); hover 80ms; transitions <150ms; 4px grid; 16px icons

### Dbnf7g1Kzp3 - Design-system file / consistent tokens (UX Engine 2.0 promo)
URL: https://www.instagram.com/p/Dbnf7g1Kzp3/
Rules:
- AI-generated screens drift (three blues, three button styles) because each decides alone; keep one design-system file at project root that every generation reads.
- Extract tokens from existing Tailwind config, CSS variables and the most reused component before inventing any; each token carries a one-line reason.
- New off-system values must be approved and documented with a reason, or replaced by the nearest token.
- Force one explicit decision per axis (type, color, space, finish) so output isn't default-generic.
Anti-patterns: silent invention of new colors per screen.

### DbLMlT3q8NA - Rebuilding a database-shaped UI (UX Engine promo)
URL: https://www.instagram.com/p/DbLMlT3q8NA/
Rules:
- Before building a table page ask who uses it and the worst mistake they could make; put destructive actions (delete) behind a type-to-confirm instead of next to edit on every row.
- Show only the columns that matter (5, not all 12 schema fields); make search the primary action when that is the task.
- Spec every state before code: loading, empty, error, success, offline, partial; skeletons must match the final layout.
Anti-patterns: all schema fields as columns, inline delete next to edit, no empty/loading states.
