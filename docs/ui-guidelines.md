# UI guidelines (from `CLAUDE SKILLS`)

The interface follows the design skills in `CLAUDE SKILLS/`, mainly `My skills/ui-ux-rules`, the *product* register of `impeccable`, and the results/progress rules of `game-ui-ux`. How each rule shows up in the app:

| Rule | In the app |
|---|---|
| Design tokens, OKLCH colours, one accent | `src/ui/tokens.css`: warm paper neutrals, ink-indigo accent; dark theme follows the system (Settings → Display can force it) |
| Red only means "wrong" | Errors and failed answers only. Tone colours avoid red: T1 teal, T2 green, T3 amber, T4 purple, neutral = text colour |
| 4px spacing grid | `--s-1` … `--s-9` spacing scale; no ad-hoc margins |
| Hairline borders, shadows only on floating things | Panels use 1px borders; only toasts and the sticky action bar float |
| No gradients, side stripes or identical card grids | Level cards are list rows with a bar; skill cards differ by content and icon |
| Touch targets ≥ 44–48px, visible focus | All buttons ≥ 44px (mic and primary 48px+); `:focus-visible` ring everywhere |
| Numbers line up | `tabular-nums` on percentages, counts and timers |
| Motion < 250 ms, respects reduced motion | Fades and bar fills only; `prefers-reduced-motion` turns them off |
| Results: headline score, change vs. last and best, then next action | `Results.tsx`: big %, "x of y right", change vs. last and best, per-skill bars, missed items, then "Review missed now" / "Done" |
| Progress is always visible | Every level card, skill card, lesson and session shows a bar or count |
| Copybook writing | Modelled on a printed 字帖: green 田/米字格, solid model cell, grey trace cells, blank cells, stroke-by-stroke breakdown. The newest stroke is highlighted in the accent, not red, because red means "wrong" |
| Phone and tablet | Left rail on wide screens, bottom bar on phones and in portrait; one-column cards and full-width pad under 520px; writing canvas blocks page scroll; palm rejection once a pen is used |
