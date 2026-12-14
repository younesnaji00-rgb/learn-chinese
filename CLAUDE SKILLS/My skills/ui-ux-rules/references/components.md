# Components

Detailed rules, one section per source post (newest first). Source: instagram.com/designmotionhq, paraphrased. Where two posts disagree, prefer the newer one; SKILL.md lists the known conflicts.

### DfhRMYRKn8p - Why a banking app feels safe (Revolut)
URL: https://www.instagram.com/p/DfhRMYRKn8p/
Rules:
- Make the balance the largest text on the screen; transactions below in smaller type.
- Transaction rows show payee, amount, and a minus sign for outgoing; incoming gets a plus so refunds never look like payments.
- Before sending, show a confirm screen repeating recipient, amount, and arrival time.
- After sending, show pending then flip to complete so users know whether money left.
- Put a Freeze-card button right on the card screen, one tap, not buried in settings.
Anti-patterns: ambiguous signs, no pre-send confirmation, hidden freeze control.

### DfemaTCBncA - Six button rules
URL: https://www.instagram.com/p/DfemaTCBncA/
Rules:
- Tap target at least 44px tall even if the button looks smaller.
- Label states the action ("Create workspace"), not "Submit".
- One primary button per screen; Cancel is ghost.
- Loading state: keep width, swap label for spinner, ignore second clicks.
- Keep a visible focus ring for keyboard users; never ship `outline: none`.
- A disabled button explains why (e.g. "Name your workspace first").
Anti-patterns: outline none, generic "Submit", width jump on loading, silent disabled button.
Code/values: min-height 44px; no `outline: none`

### DfJ_9qyCmq3 - Icon grid rules
URL: https://www.instagram.com/p/DfJ_9qyCmq3/
Rules:
- One grid: 24px canvas, 20px live area, measured at the outer edge of the stroke.
- One stroke width for the whole set: 2px, round caps and joins.
- Even stroke width and whole-number coordinates so edges land on pixels and stay sharp.
- Only three sizes, picked to match text: 16, 20, or 24.
Anti-patterns: mixed stroke widths, blurry half-pixel edges, arbitrary sizes.
Code/values: 24px grid / 20px live area / 2px stroke / sizes 16, 20, 24

### DfCRoE7hGsv - Billing page design
URL: https://www.instagram.com/p/DfCRoE7hGsv/
Rules:
- Put the next charge (amount + date) at the top, above the plan name.
- Warn beside it if the saved card expires soon so users fix it before the charge fails.
- Invoice rows: date, amount, status pill, download icon; the invoice ID goes last because users scan by date.
- On plan switch, show the pro-rated amount above the confirm button.
- Cancel is a plain text link at the bottom: findable but not a red alarm.
Anti-patterns: plan name first, red cancel button, hidden prorated cost.

### De9IDT4hr_u - Why Notion's blank page isn't empty
URL: https://www.instagram.com/p/De9IDT4hr_u/
Rules:
- On new page, focus the cursor in the title immediately; no create button.
- Hide icon, cover, comment controls until the title is hovered.
- Show one pale grey placeholder line that teaches the slash shortcut and disappears on typing; pale enough not to look like content.
- Offer a few starting points (table, board, template) under the cursor that vanish on first keystroke.
Anti-patterns: blank page requiring a create step; permanent clutter.

### De33jSIkUtH - One light source for shadows
URL: https://www.instagram.com/p/De33jSIkUtH/
Rules:
- One light source: every shadow offsets x 0, y down; focus rings and inset shadows do not count.
- Higher elements get farther, softer shadows; keep opacity steady (level 1: y 2, blur 6; level 2: y 6, blur 16; level 3: y 16, blur 40).
- Stack two layers: a tight contact shadow plus a soft ambient one.
- Use negative spread on the soft layer to trim the halo at the sides.
Anti-patterns: one-size-fits-all shadow on everything.
Code/values:
:root {
  --shadow-1: 0 1px 2px rgb(0 0 0 / .12), 0 2px 6px -2px rgb(0 0 0 / .08);
  --shadow-2: 0 1px 2px rgb(0 0 0 / .12), 0 6px 16px -4px rgb(0 0 0 / .08);
  --shadow-3: 0 1px 2px rgb(0 0 0 / .12), 0 16px 40px -8px rgb(0 0 0 / .08);
}

### DetqvE0kU8P - Nested border radius
URL: https://www.instagram.com/p/DetqvE0kU8P/
Rules:
- Inner radius = outer radius - padding (nested corners share one center). Example: outer 24, padding 8 -> inner 16.
- Borders count as padding: 24px radius with 2px border and 8px padding -> inner 24-2-8 = 14.
- Image touching the card edge (no padding): same radius as the card, rounded only on the corners that touch (img { border-radius: 24px 24px 0 0 }).
- Controls inside controls follow the same rule: segmented-control thumb inset 4px in a 12px-radius track gets radius 8, not 12 (else corners swell).
- Same radius inside and out is an AI-look tell.
Anti-patterns: identical radius on card and its inner elements.
Code/values: .card { --r: 24px; --p: 8px; border-radius: var(--r); padding: var(--p); } .card > * { border-radius: calc(var(--r) - var(--p)); }

### Deh4XHEqzX_ - AI chat input states
URL: https://www.instagram.com/p/Deh4XHEqzX_/
Rules:
- Idle state is quiet; on focus show a soft focus ring without the border jumping/shifting layout.
- Send button stays inactive until the first character is typed, then activates.
- The field grows upward as text grows; the toolbar stays fixed in place.
- Dropped files upload inline in the composer, no modal.
- While the AI answers, the send button becomes a stop button.
- Premium feel comes from designing every state.
Anti-patterns: none shown

### DejRN2Oh3p0 - Tree view rules
URL: https://www.instagram.com/p/DejRN2Oh3p0/
Rules:
- Indent each level by one fixed step and draw a thin guideline from every open folder.
- Rotate the chevron a quarter turn (to point down) on open; do not swap icons.
- Full keyboard: Right opens folder, Left closes, Up/Down moves between rows.
- Lazy-load children of large folders on open; show skeleton rows in place while the rest of the tree stays usable.
- Drag onto a closed folder: after a short hover pause, spring it open so you can drop deeper.
Anti-patterns: counting indentation gaps; mouse-only trees.

### DeQLuJ0KxqY - Checkbox vs switch vs radio
URL: https://www.instagram.com/p/DeQLuJ0KxqY/
Rules:
- Switch: acts immediately, no save button. Checkbox: takes effect only on save. Do not mix them in one form without distinction.
- Radio: pick one among up to 5 visible options; more than 5 becomes a dropdown.
- 2-4 exclusive options that should stay visible (daily/weekly/monthly): segmented control.
- Parent checkbox has three states: all on checked, none empty, mixed dash; clicking the dash turns all children on.
- Label is part of the control: whole row is the hit target, at least 44px tall (a 16px box alone is missed).
- Deciding question: does it act now or on save?
Anti-patterns: mixing switches and checkboxes; parent shown empty when some children are on.
Code/values: 44px row, 5 options threshold

### DeCPyOTqzqh - Modal vs bottom sheet vs drawer
URL: https://www.instagram.com/p/DeCPyOTqzqh/
Rules:
- Sheet keeps the page visible; modal hides it behind a scrim. Use sheet when context is needed while editing; modal for full-stop decisions (delete account).
- Sheet has three snap points: peek (summary), half (form), full (long content); release springs to nearest.
- Dismiss by drag velocity, not distance: a quick flick closes from anywhere; a slow drag must cross the halfway line.
- On desktop the sheet becomes a side drawer: min 320px, max 40% of screen.
- Never stack two sheets; replace content and add a back arrow.
Anti-patterns: sheets at arbitrary heights; stacked sheets.
Code/values: 320px min, 40% max width

### Dd3nH-NNkR3 - Kanban drag decisions
URL: https://www.instagram.com/p/Dd3nH-NNkR3/
Rules:
- Drag preview lifts with a shadow and a 3 degree tilt (card "in hand").
- Drop placeholder is exactly the card's size so the column opens once and nothing else moves; a thin line makes cards below jump.
- Show WIP limits in the column header (e.g. 4 of 4); turn it amber at the limit.
- Collapse columns to a vertical label with count (e.g. Done 42); avoid horizontal scrolling.
- Use swim lanes (rows by team/priority) rather than a second board.
Anti-patterns: thin insertion line causing reflow; two boards.
Code/values: 3deg tilt

### DdoDi8uNRiI - Card system
URL: https://www.instagram.com/p/DdoDi8uNRiI/
Rules:
- A card is one entity: one title, one subject, one destination. A form section is not a card; cards for everything is an AI tell.
- Treatment by background: border on white, shadow on tinted, flat inside a panel.
- Clickable card is clickable everywhere (whole surface, one action), hover lifts the whole thing; with two buttons inside it is a panel, not a card.
- Never nest cards; inner one is flat, dividers do grouping.
- Media keeps one aspect ratio across the grid (e.g. 16:9), cropped not stretched.
- Dark mode: shadows vanish, bring back borders one step lighter than the surface; elevation = surface tint.
Anti-patterns: card inside a card; mixed image ratios.
Code/values: 16:9

### DdbOcQ9tpKW - Week calendar layout
URL: https://www.instagram.com/p/DdbOcQ9tpKW/
Rules:
- 7 columns x 24 rows; hour labels sit on the grid line, not in the cell.
- Red now-line; open scrolled to current time, not midnight.
- Color per calendar: 3px left stripe, fill at 10% opacity, title readable on every color.
- Overlapping events split width side by side (2 -> half, 3 -> third); never stack or hide behind "+1".
- Height = duration: 1 hour = 60px; 15 min still shows title on one clipped line; shorter is a hover bar.
- Drag on empty space to create, snap to 15 minutes; move by body, resize by bottom edge only; update time label live during drag.
- All-day events in a pinned row above the grid that stays when scrolling hours.
Anti-patterns: full-fill colors (rainbow week); "+1" hiding.
Code/values: 3px stripe, 10% fill, 60px/hour, 15 min snap

### DdWFVgYNYRB - Chat UI decisions
URL: https://www.instagram.com/p/DdWFVgYNYRB/
Rules:
- Group messages from the same sender within 2 minutes: one avatar per group, 4px gap inside group, 16px between groups.
- No timestamp on every bubble: date divider on date change; exact time on hover.
- Sent bubble appears instantly; sent state fades in later; failure shows an inline red retry, not a spinner.
- New message while reading: do not jump the list; show a count pill that scrolls to bottom on tap; auto-anchor only if already at the bottom.
- Typing indicator lives in the flow (three dots with avatar) and leaves without shifting layout.
- Composer grows to 5 lines then scrolls; Enter sends, Shift+Enter newline; attachment previews above text, not inside.
Anti-patterns: timestamps on all bubbles; spinner on own messages.
Code/values: 4px / 16px gaps, 2 min, 5 lines

### Dcnuc60NbeO - Notification badge system
URL: https://www.instagram.com/p/Dcnuc60NbeO/
Rules:
- Cap counts (99+) so the badge shape stays stable; pin it to the icon's top corner so the icon doesn't move with digit count.
- Red = act now, green = online; a count badge and a status dot are different objects. Dot = something changed, number = how much; never show both.
- Clear the badge as soon as the view is opened - lingering badges train users to ignore all badges.
- When the count rises, tick it up; never flash through zero.
- Badge only things that need a decision; badging everything makes the color meaningless.
Anti-patterns: badge that lingers after viewing, count reset flicker, dot plus number together.
Code/values: cap "99+"

### DcikWR-NQPT - Avatar UI
URL: https://www.instagram.com/p/DcikWR-NQPT/
Rules:
- Fallback chain: image, then initials, then generic icon as last resort; never a broken image square.
- Derive the background color deterministically from the name so a person has the same color everywhere.
- Show two initials (first+last); one letter only at tiny sizes.
- Overlapping group: cap the visible avatars and show "+3" for the rest.
- Online status goes on a ring around the avatar, not a separate badge.
- Use only three sizes: 24 (lists), 32 (headers), 40 (profiles).
Anti-patterns: random palette per render, lone single initial at normal sizes.
Code/values: sizes 24/32/40px

### DcGQMxYNjxh - Resizable panels
URL: https://www.instagram.com/p/DcGQMxYNjxh/
Rules:
- Visible divider 1px, but grab target 12px.
- Clamp drag between min and max width so a panel can't collapse into something unrecoverable.
- Snap fully closed near the edge; no sliver half-states.
- During drag, add a full-page invisible overlay so iframes/text selection don't eat mouse events.
- Set the resize cursor on the whole body while dragging so it doesn't flicker.
- Persist the width across reloads.
Anti-patterns: 1px hit area, unbounded drag, frozen drag over iframes.
Code/values: divider 1px / hit area 12px

### Db0M74jtjQS - Bulk actions in tables
URL: https://www.instagram.com/p/Db0M74jtjQS/
Rules:
- Header checkbox has three states: checked, empty, indeterminate; clicking indeterminate selects all (never clears).
- When select-all grabs only visible rows, say the total: "Select all 247 matching", updated live with filters.
- Support Shift-click range selection.
- Keep selection in app state so it survives pagination, not tied to visible rows.
- Bulk delete: skip confirm modal; echo the count in the button, execute, then offer Undo for 10 seconds.
Anti-patterns: two-state header checkbox, selection lost on page change, confirm modal for reversible actions.
Code/values: undo window 10s

### DbAsaXANvpq - Multiplayer collaboration UX
URL: https://www.instagram.com/p/DbAsaXANvpq/
Rules:
- Interpolate remote cursor positions (server ~10 updates/s, render 60 fps) so cursors glide instead of teleporting.
- Assign each user a color hashed from their user ID so the same person always has the same color across sessions.
- Show presence as stacked avatars: ~3 faces then a "+N" counter.
- When a user grabs an object, outline/glow it in their color and lock it for others - prevents conflicting edits.
- Clicking an avatar should make your viewport follow theirs (pan/zoom live) - a design review without screen share.
Anti-patterns: Cursors that jump at network rate; two users editing the same object.
Code/values: 10 updates/s server vs 60 fps render

### Da4-EmYNYAP - Dangerous action patterns
URL: https://www.instagram.com/p/Da4-EmYNYAP/
Rules:
- Hold-to-confirm: a progress ring over ~300ms replaces a confirmation dialog; releasing early cancels the action.
- Name the action on the buttons ("Delete project" / "Keep project") instead of "Are you sure? Yes/No" - the verb is the warning.
- Never place destructive buttons where the primary/confirm button normally sits - muscle memory clicks blind.
- Reserve red for destruction only; a red "Log out" makes real delete look routine.
- Put irreversible account/project deletion in a bordered, labeled "danger zone" at the bottom of the page (geography = friction).
- Add a cooldown for the worst actions (e.g. "deletion scheduled, 14 days to cancel").
Anti-patterns: Generic "Are you sure?" dialogs nobody reads; red used on non-destructive actions.
Code/values: 300ms hold; 14-day cancel window

### DaxPFk9tOuy - Context menus
URL: https://www.instagram.com/p/DaxPFk9tOuy/
Rules:
- Measure available space before opening: flip up if no room below, mirror left if no room right; stay anchored to cursor and inside the viewport.
- Group actions by intent with dividers (rename+duplicate, share+copy link); put delete alone at the bottom in red; avoid 12 flat items.
- Submenus: use a hover-intent safe triangle from cursor to submenu so diagonal mouse movement does not close it.
- Keyboard: arrows move, letters jump (D = Duplicate), Escape closes one level only.
- Mobile: long-press opens the same actions as a bottom sheet - one menu system, two triggers.
Anti-patterns: Menus clipped by viewport edges; flat ungrouped lists; submenus that close when cursor drifts.

### DZfDbWdNTU5 - Filter chips
URL: https://www.instagram.com/p/DZfDbWdNTU5/
Rules:
- Chips need three distinct states: idle, active, disabled; active must clearly differ from idle.
- Update result count immediately on every chip toggle.
- Make AND/OR logic clear: within one group results grow (OR), across groups they shrink (AND).
- Provide one "Clear all" button with a count of active filters.
- On mobile scroll chips horizontally in one row with an edge fade hint.
- Keep active filters pinned/visible at top so users see why the list shrank.
Anti-patterns: Active looks like idle; wrapping chips that bury results.

### DZUtKvIqrHo - Slider design
URL: https://www.instagram.com/p/DZUtKvIqrHo/
Rules:
- Make hit area far larger than the ~4px track; the whole row should respond to drag.
- Fill the track left of the thumb to show progress.
- Snap to discrete steps when values are discrete (volume, ratings, price).
- Float the exact value above the thumb while dragging, then fade.
- Two thumbs for ranges (min/max).
- Keyboard: arrow keys step by one, Home/End jump to extremes.
Anti-patterns: 4px-only hit target; unlabeled value while dragging.
Code/values: 4px track

### DZHt9j8t1vW - Star rating
URL: https://www.instagram.com/p/DZHt9j8t1vW/
Rules:
- Hover previews the fill before click; mouse leave snaps back to the saved value (preview and selection are separate layers).
- Render true averages with partial/clipped star (4.4 is not 5 full stars).
- Fill stars left to right with a 30ms stagger, not all at once.
- Pair discrete stars with a continuous ring to summarize.
Code/values: 30ms stagger

### DZCk62ftEPU - Drag and drop
URL: https://www.instagram.com/p/DZCk62ftEPU/
Rules:
- On grab give three signals: cursor change, card lift, background dim.
- Drop zones respond first: insertion line between items, fill highlight on zone hover.
- Snap for structured lists/kanban; free placement for canvases.
- After a drop show a toast with Undo (~5s).
Anti-patterns: No drop preview (blind drop); wrong snap model.
Code/values: 5s undo

### DY9avLYtAri - Toggle switch
URL: https://www.instagram.com/p/DY9avLYtAri/
Rules:
- Rail width = 2x knob diameter; padding = knob radius.
- Animate rail color, knob slide, knob shadow and label crossfade together in 250ms ease-out.
- Space toggles, visible focus ring, announce state to screen readers (role switch/aria).
- Flip immediately, show spinner in knob, roll back if server rejects.
Code/values: rail = knob x 2; padding = knob/2 (radius); 250ms ease-out

### DYj367uNQlW - Tabs
URL: https://www.instagram.com/p/DYj367uNQlW/
Rules:
- Active indicator slides (spring) rather than teleporting; match content fade timing.
- Do not wrap many tabs; scroll horizontally with edge fades and desktop chevrons.
- Keyboard: arrows between tabs, Home/End jump to first/last, Tab moves to next focus group.
- Focus ring and active state must not share a color.
- Mobile: segmented control under 5 tabs, bottom sheet over 5.
- Content transition: fade out, pause 80ms, fade in; match heights to avoid layout shift.
Code/values: 80ms pause between fades

### DYZfCfKhOId - Search as a system
URL: https://www.instagram.com/p/DYZfCfKhOId/
Rules:
- Placeholder copy is onboarding: say what is searchable ("Search by name, SKU or brand"), not just "Search".
- Show recent searches on focus; one click fills the bar.
- Rank autocomplete by click popularity, not alphabetically; show a category badge per option; ~3 suggestions beat 10.
- Keyboard: arrows navigate results, Enter selects, Escape closes; keep the focus ring visible.
- Zero results must not be a dead end: suggest alternatives, popular searches or category jumps.
Anti-patterns: Bare "Search" placeholder; blank "no results" state.

### DXoUdH2t8Id - Tooltip rules
URL: https://www.instagram.com/p/DXoUdH2t8Id/
Rules:
- Delay showing by 300ms so passing cursors do not trigger noise.
- Include an arrow/tail pointing to the trigger.
- Flip position near viewport edges; never clip the tooltip.
- Dismiss on mouseleave, Escape, focus out and tap outside.
- Max width 300px, one or two sentences; a tooltip is a hint, not documentation.
Anti-patterns: Instant tooltips; sticky tooltips; clipped tooltips.
Code/values: delay 300ms, max-width 300px

### DXd50_jNsAf - Dropdown rules
URL: https://www.instagram.com/p/DXd50_jNsAf/
Rules:
- Make the trigger obvious: chevron arrow, hover state, minimum 44px click target.
- Flip upward when the menu would overflow the viewport bottom.
- Keyboard: arrows move, Enter selects, Escape closes.
- Add search past 10 items; virtualize the list above 100 items.
- Animate open in under 150ms.
Anti-patterns: Clipped last option; mouse-only dropdowns.
Code/values: 44px target, >10 items search, >100 virtualize, <150ms

### DXRpZTTMr9a - Toast rules
URL: https://www.instagram.com/p/DXRpZTTMr9a/
Rules:
- Position: desktop bottom-right, mobile top; never centered (blocks work).
- Timing by type: info 4s, warning 7s, errors persist until acknowledged; a fixed timer is a bug.
- Stack max 3 visible; new ones push older up with spring physics, damping 20, stiffness 180.
- Always dismissible: close button, swipe on mobile, pause on hover.
- Color coding needs an icon plus a left border color; tint alone fails ~6% of users.
Anti-patterns: Centered toasts; undismissable toasts; color-tint-only types.
Code/values: spring damping 20, stiffness 180; info 4s, warning 7s

### DVdixdNjGhC - Glassmorphism in 4 CSS lines
URL: https://www.instagram.com/p/DVdixdNjGhC/
Rules:
- Glass card recipe: translucent white background, backdrop blur, 1px light border, soft shadow; place over colorful blurred shapes so the blur shows.
- Transparency: background rgba white ~0.35 (tune with opacity).
- Blur: backdrop-filter 20px.
- Border: 1px semi-transparent white (0.5) defines the edge.
- Shadow: soft, large and low-opacity (0.15 black).
Anti-patterns: Opaque dark card with no blur/border (flat, no depth).
Code/values: background: rgba(255,255,255, 0.35); backdrop-filter: blur(20px); border: 1px solid rgba(255,255,255, 0.5); box-shadow: 0 8px 32px rgba(0,0,0,0.15);

### DVZOM4HDJif - border-radius sets personality
URL: https://www.instagram.com/p/DVZOM4HDJif/
Rules:
- Sharp 90deg corners snag the eye; rounded corners let the eye flow - round corners for friendly UI.
- Match radius to brand: 0px = authority (banks, government, law firms); ~8-9px = professional (SaaS, enterprise); ~20px = friendly (consumer apps); full pill (~54%/50%) = playful (social, Gen Z).
- Pick one radius level deliberately rather than guessing; it changes the feel of the whole UI.
Anti-patterns: Arbitrary radius not matched to brand tone.
Code/values: border-radius: 0px / 8px / 20px / 54% (pill); slider demo 18px -> 40px

### DU_Nv2UjFSm - Decoy effect in pricing
URL: https://www.instagram.com/p/DU_Nv2UjFSm/
Rules:
- Add a third plan that is a decoy: priced close to the target plan ($14 vs Premium $16) but with clearly fewer features.
- The decoy makes the target look like better value; in demo choice of Premium rose from 20% to 35%+ (Basic 80% -> 57%).
- Make plans directly comparable on the same rows (pages, support, users, price) so the target wins on value ("only $2 more for way more value").
Anti-patterns: Only two plans, where most people pick the cheapest.
Code/values: Basic $8 / Pro (decoy) $14 / Premium $16

### DUf3nehjIg7 - Pricing card psychology
URL: https://www.instagram.com/p/DUf3nehjIg7/
Rules:
- Anchoring: show the high price first, crossed out (e.g. $49), next to the real price ($29).
- Social proof: badge the recommended plan "Most popular".
- Loss aversion framing: "Save 40%" rather than "pay less".
Anti-patterns: Plain card with a single price and no framing.
Code/values: $49 struck, $29, "Most popular", "Save 40%"

### DUSsx9SDCCv - Rounded corners feel safe
URL: https://www.instagram.com/p/DUSsx9SDCCv/
Rules:
- Sharp corners read as threatening (amygdala); rounded edges signal safety and approachability, so round buttons, cards and toggles for friendly/trustworthy UI.
Anti-patterns: Harsh sharp-cornered clinical interfaces for consumer products.

### DUQqwPBDLhL - Stripe checkout button built from CSS
URL: https://www.instagram.com/p/DUQqwPBDLhL/
Rules:
- Buttons: solid brand background (purple signals trust), white text for contrast, generous padding.
- Soften with border-radius; use a clean modern font (Inter) at heavier weight for confidence.
- Add a soft colored box-shadow glow for depth.
- On hover, scale up slightly as a micro-interaction showing it is clickable.
Anti-patterns: Unstyled raw HTML button.
Code/values: (background purple, white text, border-radius, font Inter bold, box-shadow soft purple glow, hover scale)
