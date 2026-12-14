# Dashboards, tables, charts, numbers

Detailed rules, one section per source post (newest first). Source: instagram.com/designmotionhq, paraphrased. Where two posts disagree, prefer the newer one; SKILL.md lists the known conflicts.

### DfcBjKWjpYS - Tidepool surf-club dashboard case study
URL: https://www.instagram.com/p/DfcBjKWjpYS/
Rules:
- Organize the screen around the questions the user has at that moment (can we surf, what is in trouble, what do I fix first), each answered by one section.
- Put related time series (tide, swell, wind, lessons) on one shared time axis with a "now" line.
- Flag problems in-place with one alert color (plum) right where the problem sits in the schedule.
- Sort to-fix items earliest first; state what is missing, for whom, and offer the likely fix as one button.
- Conditions that are information (wind forecast) stay neutral grey, not alarm red; no red anywhere in the screen.
- Use tabular figures for times, riders, and boards so columns read like a tide table.
- Write a use-specific design system first (e.g. cool paper, chart blue, plum alerts), then build the screen.
Anti-patterns: red for every warning; forecast info styled as alarms.

### DfMkz9JB-xC - Why Vercel's dashboard feels expensive
URL: https://www.instagram.com/p/DfMkz9JB-xC/
Rules:
- Status is a small dot plus one word (Ready, Building); color never fills the card.
- Each project card shows last deploy info: commit message, branch, and when; no vanity charts.
- One solid button per screen ("Add New"); every other control is ghost.
- Monospace only for copyable strings (domains, commit hashes); the rest sans.
- Keep secondary actions (logs, settings) in one menu until the card is hovered/used, to avoid a wall of icons.
Anti-patterns: colored card fills, icon walls, vanity charts.

### Deoa1KZiqp2 - KPI row rules
URL: https://www.instagram.com/p/Deoa1KZiqp2/
Rules:
- Color only the number that is off (red only when bad); not every delta green/red.
- 4 cards per row max (a fifth gets skipped); one number per card, detail goes in drill-down; red at a time.
- Every delta names its period (e.g. 7d), always.
- Show the goal alongside the value.
- Put units on the value, not in the label.
- Six cards fighting for one row is a failure.
Anti-patterns: every delta colored; KPI cards that bury the bad number.

### Del2E8Ah8bi - Honest dashboard charts
URL: https://www.instagram.com/p/Del2E8Ah8bi/
Rules:
- Bar charts start the axis at zero (a truncated axis at 90 makes a small gain look 3x).
- Do not give every series a bright color; highlight the one that matters (e.g. pro plan teal) and make the rest gray.
- Label lines directly at line ends instead of a separate legend.
- Beyond 5 series, switch to a sortable table instead of spaghetti lines.
- Annotate spikes/peaks with a short note (e.g. "launch day") so nobody has to ask.
Anti-patterns: truncated bar axis; five rainbow colors; legend box; 12-line chart.

### Dc3KFOaNfnW - Data table design system (6 tips)
URL: https://www.instagram.com/p/Dc3KFOaNfnW/
Rules:
- Numbers right-aligned with tabular figures; text left-aligned; never center amounts.
- Use one hairline between rows and a hover highlight instead of zebra stripes; stripes only for very wide rows.
- Offer row-height modes: compact 40, default 48, comfortable 56, via one toggle.
- Pin the first column on horizontal scroll and the header on vertical scroll.
- Empty cell shows a dash (distinguish missing vs zero vs loading); long text truncates with tooltip on hover; numbers never truncate.
- Row actions revealed on hover/focus, not 50 pencils; touch gets a kebab menu.
- Sort arrows only on the active column.
Anti-patterns: centered amounts, zebra stripes on everything, always-visible action column, exploding row heights.
Code/values: row heights 40/48/56px

### DZxM_QoNZ0n - Pagination
URL: https://www.instagram.com/p/DZxM_QoNZ0n/
Rules:
- Use cursor pagination ("after this ID") instead of offset for changing data - offset causes duplicates/drift.
- Choose by job: numbered pages for jumping, "Load more" for control, infinite scroll for feeds.
- Truncate page links: first, gap, current neighborhood, gap, last; always keep first and last reachable.
- Restore scroll position and list state when returning from a detail page.
- Put page number/state in the URL so it is shareable and refresh-safe.
Anti-patterns: Rendering 500 page links; losing place on back navigation.

### DZM5K5otAGy - Honest charts
URL: https://www.instagram.com/p/DZM5K5otAGy/
Rules:
- Bar charts must start at zero; truncated baselines exaggerate (4% looks like 400%).
- Bars compare values; lines show change over time; avoid pies beyond 5 slices.
- Color encodes: categorical for groups, sequential for scale, diverging for above/below; use one accent and gray the rest.
- Remove heavy gridlines, 3D, shadows (Tufte data-ink ratio).
- Label lines directly, drop the legend.
- Aim for slopes near 45 degrees; do not squash or over-stretch aspect ratio.
Anti-patterns: Truncated axis; 3D bars; pie with many slices.
Code/values: 45-degree banking
