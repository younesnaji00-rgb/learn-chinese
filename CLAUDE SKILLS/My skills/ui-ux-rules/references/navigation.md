# Navigation, search, shortcuts

Detailed rules, one section per source post (newest first). Source: instagram.com/designmotionhq, paraphrased. Where two posts disagree, prefer the newer one; SKILL.md lists the known conflicts.

### DfreUkyBNQg - Crowded toolbars and Hick's law
URL: https://www.instagram.com/p/DfreUkyBNQg/
Rules:
- Show only the 3-5 tools used daily (count actual taps, not what shipped).
- Give exactly one action the accent; others stay quiet.
- Put a text label under every icon.
- Move rare tools behind a "More" menu.
- Group the remaining tools by job (e.g. Edit, Adjust) in short groups.
- Provide keyboard shortcuts for experts.
Anti-patterns: 12 equal icon-only tools in one row.

### De1Swx4hE8W - First-run onboarding instead of tours
URL: https://www.instagram.com/p/De1Swx4hE8W/
Rules:
- Ask at most one question on first run, then open the app (extra questions like role cause quits).
- Home opens on a three-task checklist with one already ticked.
- Empty state shows one action button instead of a blank list.
- One coach mark near the thumb on the next needed button; after three tooltips people stop reading.
- Keep Skip in the same corner on every step; checklist remembers progress on return.
Anti-patterns: multi-step skipped tours, long onboarding questions, chains of tooltips.

### Degse6ngixY - Breadcrumb rules
URL: https://www.instagram.com/p/Degse6ngixY/
Rules:
- Every level is a link except the current page.
- The last crumb matches the page title.
- Past 4 levels, fold the middle levels, keep both ends.
- On mobile, show a 44px back link to the parent.
Anti-patterns: relying on the browser back button.
Code/values: 4 levels, 44px

### DebjCwWlDJT - Teaching keyboard shortcuts
URL: https://www.instagram.com/p/DebjCwWlDJT/
Rules:
- Every menu row shows its shortcut keys, right aligned.
- Tooltips appear after 500ms and repeat the same keys.
- After 3 mouse uses of an action, show one quiet tip - never on first use.
- One shortcut per action, the same everywhere.
Anti-patterns: hidden shortcuts; inconsistent keys.
Code/values: 500ms, 3 uses

### DcLaVaGNfoy - Restore scroll position
URL: https://www.instagram.com/p/DcLaVaGNfoy/
Rules:
- Save scroll position per history entry and restore it on back navigation instead of resetting to the top.
- Offset the restored position by sticky header height; use scroll-margin-top on anchor targets so headings aren't hidden under the bar.
- Avoid infinite scroll that makes the footer unreachable (links, contact, terms); keep footer accessible.
Anti-patterns: SPA resetting scroll to 0 on route change; anchors landing under a sticky header; unreachable footer.
Code/values: scroll-margin-top

### DZruKB6N1X0 - Command palette
URL: https://www.instagram.com/p/DZruKB6N1X0/
Rules:
- Open with Cmd/Ctrl+K; use fuzzy matching with matched letters highlighted.
- Group results (recent, then actions, then pages) rather than one flat list.
- Fully keyboard-driven: arrows move, Enter runs, Escape closes.
- Show recent commands when opened empty.
- Async commands show inline spinner; keep palette open, never freeze the whole screen.
- Support nested commands (e.g. Change theme); Escape goes back one level.
Anti-patterns: Empty palette on open; flat result list.

### DYH5vQcK1DS - Serial position effect
URL: https://www.instagram.com/p/DYH5vQcK1DS/
Rules:
- Put the most important items first and last; the middle is forgotten. Navbar: logo first, conversion CTA last, weakest links in the middle.
- Landing pages: open with the strongest value proposition, close with the strongest proof (testimonials, logo wall, founder note).
- Onboarding: slide one hooks, final slide pays off; filler goes in the middle.
Anti-patterns: Burying the key goal or CTA mid-list.

### DXyrs2YN9iS - Navigation patterns
URL: https://www.instagram.com/p/DXyrs2YN9iS/
Rules:
- Tab bar: mobile only, 3-5 top-level destinations max, always visible and thumb reachable.
- Sidebar: desktop, for hierarchical content or more than 5 sections; persistent and collapsible, never hidden behind a click.
- Hamburger: mobile secondary content only (settings, account, support), never primary navigation - hidden menus get ~40% fewer clicks.
- Command palette (cmd+K): power-user add-on, never the only primary nav since new users do not know it exists.
- Breadcrumbs: only when hierarchy is deeper than 2 levels; they show position, skip them in flat structures.
- Mobile = tabs, desktop = sidebar.
Anti-patterns: Hamburger as main nav; breadcrumbs in flat sites; more than 5 tabs.
