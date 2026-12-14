# Mobile and touch

Detailed rules, one section per source post (newest first). Source: instagram.com/designmotionhq, paraphrased. Where two posts disagree, prefer the newer one; SKILL.md lists the known conflicts.

### DfwojjrirKz - Touch target sizes
URL: https://www.instagram.com/p/DfwojjrirKz/
Rules:
- Touch targets: 44x44 pt on iOS, 48x48 dp on Android.
- Web: WCAG 2.2 AA minimum is 24x24 CSS px; aim for 44.
- Enlarge the hit area with padding, not the icon: 20 + 12 + 12 = 44.
- Hit areas must never overlap; give small neighbouring targets about 8px of space.
Anti-patterns: a 20px icon used as the whole button.
Code/values: 20px icon + 12px padding each side = 44px

### De6jOQuBIKO - Why Airbnb search is effortless
URL: https://www.instagram.com/p/De6jOQuBIKO/
Rules:
- Tapping the search pill opens a full-screen sheet with a single task.
- Break where/when/who into one step at a time; each finished step collapses to a tappable one-line summary.
- Show a live result count on the primary button that updates with filters.
- Put the map/list toggle in one floating pill near the bottom, within thumb reach.
- Before typing, show recent searches/nearby places for one-tap starts.
Anti-patterns: one long search form.

### DeyuDIphgj3 - Mobile rules for desktop-built UIs
URL: https://www.instagram.com/p/DeyuDIphgj3/
Rules:
- On phones, turn tables into cards or keep only the key columns.
- Input text must not trigger iOS zoom on focus (use 16px).
- Enlarge buttons for thumbs on touch devices.
- Fixed bottom bars must clear the home indicator (safe-area inset).
Anti-patterns: Desktop-only layouts shipped unchanged to mobile.

### Deq_kvJBI3g - Five phone breakages at 375px
URL: https://www.instagram.com/p/Deq_kvJBI3g/
Rules:
- Below 640px, turn each table row into a card so status/deadline are not hidden behind horizontal swipe.
- Big figures wrap in narrow cards (the "+" lands alone): keep numbers on one line (nowrap) and shrink big figures on phones.
- Input font-size >= 16px on phones or Safari zooms on focus; also set the right keyboard type per field.
- Touch targets 44px; apply only to touch (pointer: coarse) so mouse keeps dense layout.
- Fixed bottom bar: pad with the safe-area inset and leave room under content so it does not cover the last row.
Anti-patterns: all table columns kept on phone; 14px inputs; fixed bar under home indicator.
Code/values: 640px breakpoint, 16px, 44px

### DeY-H8hDDRk - Voice message button
URL: https://www.instagram.com/p/DeY-H8hDDRk/
Rules:
- On press, start a timer and swell the mic button past the thumb so the user knows it is listening.
- Slide left past a fixed line: the hint turns into a trash can, release deletes instead of sending.
- Slide up to lock recording, freeing the thumb; a stop button replaces the gesture so nothing ends by accident.
- Waveform animates with the voice; flat waveform shows the mic is muted.
- Playback bubble shows length and waveform, is draggable to seek, supports faster playback with bars filling as it plays.
Anti-patterns: none shown

### Dc8RfGzNPCN - Tables on phones: restructure, don't shrink
URL: https://www.instagram.com/p/Dc8RfGzNPCN/
Rules:
- On mobile choose which columns survive by priority (use, identity, value, state), not leftmost-first; drop the ID first.
- Do not scroll horizontally (hides half the row); stack each row into two lines: name left, amount right, status and due date beneath.
- Put the amount in one fixed slot (top right) with tabular figures so the cards still compare.
- Cards have no header row, so label ambiguous values ("Due March 4") but not obvious ones (a dollar amount).
- Move sorting into a control; hidden columns are revealed by tapping the row (small extras expand in place, full record in a bottom sheet), never a new page for a glance.
- Switch to cards by the table's own width (about 700px for six columns) using a container query, so a desktop side panel also gets cards.
Anti-patterns: shrinking the table, horizontal scroll, card amounts that drift out of alignment.
Code/values: ~700px threshold for 6 columns; container query

### Db78b8stxa6 - Pull-to-refresh
URL: https://www.instagram.com/p/Db78b8stxa6/
Rules:
- Fire refresh only past a threshold; releasing earlier snaps back without reloading.
- Add resistance as the user drags further (not 1:1) so it feels weighty.
- At the threshold, hand off the stretch indicator to a spinner (gesture becomes the loader).
- One short haptic tick at the threshold, before release.
- Rubber-band overshoot then settle; no hard stop.
- Don't lock scrolling during reload; keep the list alive underneath.
Anti-patterns: 1:1 drag, hard stop, frozen content while loading.

### Dbp5G_otN_c - Hover on touch
URL: https://www.instagram.com/p/Dbp5G_otN_c/
Rules:
- Guard hover styles with @media (hover: hover) (not device sniffing) and pair with (pointer: coarse) when targets need to grow.
- Never hide the primary action behind hover; hover reveals extras only. Move hidden actions into the card, a swipe, or a bottom sheet.
- Tap targets 44px; pad the hit area and keep the icon small (a 20px icon misses the thumb).
Anti-patterns: first tap faking hover and leaving actions stuck lit.
Code/values: @media (hover: hover); @media (pointer: coarse); 44px targets

### DasD0mctu1m - Swipe gesture actions
URL: https://www.instagram.com/p/DasD0mctu1m/
Rules:
- Use two thresholds: short pull reveals action buttons; pulling past the commit line fires the action on release.
- Add rubber-band resistance while dragging; at the commit point pop the icon, drop the resistance and fire a haptic tick.
- Direction convention: right swipe = safe actions (archive, mark), left swipe = destructive (red); never swap sides.
- Gestures are invisible: on first launch peek the first row (half-reveal buttons then settle back) as a one-time hint.
- Full-swipe delete must be paired with an undo toast (~5 seconds) instead of a dialog.
Anti-patterns: Swapped swipe directions causing wrong deletes; undiscoverable gestures.
Code/values: undo toast 5s

### DV84QvajG4R - Fitts's law
URL: https://www.instagram.com/p/DV84QvajG4R/
Rules:
- Target acquisition time depends on distance and size: make primary targets bigger and place them close to where the user's pointer/thumb already is.
- On mobile put the primary action within thumb reach (bottom of screen), not at the top. (Demo claims tap rate 12% -> 34%.)
- Reduce distance to zero where possible: context/right-click menus, floating action buttons, inline edit - the best target is the one already under the cursor.
Anti-patterns: Most important action at top of a mobile screen while the thumb rests at the bottom.
