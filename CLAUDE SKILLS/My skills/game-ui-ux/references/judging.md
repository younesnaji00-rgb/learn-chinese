# Judging game screens: blind two-judge scoring

This adapts the blind two-judge method from the MengTo combat-polish skill to static game screens. Use it for every UI review whose result decides what ships. Never score your own captures yourself.

## 1. Capture

- **One picture per screen state and window shape:**
  - 1920×1080 always;
  - 1920×1200, 1440×1080 and 2560×1080 for screens whose layout can break.
- **Stage HUD shots mid-rep:** a target up, a fresh verdict showing, numbers non-zero.
- **Stage menu shots with real content:** a long list scrolled, a modal open, an error showing.
- **Keep a fixed crop:** the whole window.
- **Also capture states:** hover, focus, disabled, empty, error, first-run and returning player, before and after a rebind.
- **Never edit the build mid-batch.** One batch = one build.

## 2. Anonymise

- Copy the images to a judging folder under neutral ids `<round>-NN.png`, shuffled with the round name as seed.
- Write `list.md` with one line per id: what the screen is and what the player is trying to do there. Leave out what changed and what you hope for.
- Keep a private key file (id → original file) out of the judges' folder.
- Mix in one or two old images from an earlier round as calibration.

## 3. Rubrics (each part 0, 0.5, 1, 1.5 or 2; total out of 10)

### HUD rubric (screens seen during play)

| Part | 2 = | 0 = |
|---|---|---|
| P1 Glance | With eyes on the crosshair, the state that matters (health, ammo, the last shot's verdict, progress) reads from brightness, length or shape alone | You must look away and read text to know your state |
| P2 Legible over the scene | Every text and icon has an outline or plate; contrast holds over the brightest patch; sizes are 18 px or more | Something vanishes against the scene, or the text is tiny |
| P3 View kept clear | Crosshair zone empty; persistent HUD at the edges and small; transient feedback near but not on the crosshair | Panels cover the play space, or clutter crowds the centre |
| P4 Feedback and cause | Each event has a distinct, timely cue; failures name their cause; nothing stale piles up | Cues are missing, generic, ambiguous, or stacked and stale |
| P5 One system | One style, one meaning per colour, aligned to a grid, numbers in tabular figures | Each element looks like it came from a different game |

### Menu rubric (menus, briefings, results, settings, editors)

| Part | 2 = | 0 = |
|---|---|---|
| P1 First impression and hierarchy | In 2 s it's clear where you are and what the one main thing is | The eye wanders; everything has the same weight |
| P2 Clarity | Bullets or short lines, at most 3 fonts and 3 tones, text 18 px or more, labels name things plainly | Walls of text, tiny or low-contrast type, jargon |
| P3 Next action | The primary action is obvious and focused; Back is visible in its usual place; keys shown are the real bindings | No obvious next step, or a dead end |
| P4 Workload | At most 4 choices per decision, nothing to remember from another screen, sensible defaults, live preview where settings change something | Many equal options, hidden effects, memory needed |
| P5 One system and polish | Same components, spacing grid, alignment and states (hover, focus, disabled) across screens | Mixed styles, misalignment, missing states |

**Anchors:** 10 best in class; 8 polished, nits only; 6 works and reads clearly but rough; 5 the idea is there but distracts; 3–4 clearly wrong; 1–2 barely works.

## 4. Judge prompt (send two at once, worded differently)

**Judge A:**

> You are a strict game UI reviewer. Open `<folder>/rubric.md` and `<folder>/list.md`, then open every image listed. Open no other file. For each image, score the rubric's five parts 0–2 (halves allowed, never round up), using the HUD rubric for screens seen during play and the menu rubric for the rest, as `list.md` says. Reply with only a JSON array: `[{"id": "...", "p1": 0, "p2": 0, "p3": 0, "p4": 0, "p5": 0, "total": 0, "fault": "<the single biggest problem, one sentence, naming the element>", "next": "<the single change that would raise the score most, one sentence>"}]`.

**Judge B:** the same request in other words, for example "Grade each screenshot as a player-experience reviewer would…".

Also run the **letter test** on HUD screens. A third judge gets a copy with letters on each element and answers, for each letter, what it is and what it does, without context. Every wrong answer is an issue.

## 5. Merge

- **Per image:** keep the lower total. Log both totals and the lower judge's fault and next.
- **Calibration:** if a judge scored a calibration image more than 1 point away from its earlier score, re-run that judge.
- **Work list:** the "next" lines, first those both judges name, ranked by severity × how central the screen is (P0–P3).
- **Report each result** with its rubric, e.g. "Settings 5 → 7.5 (menu rubric, two blind judges, lower kept)".

## 6. When to stop

- Stop when the lower score meets the bar (default 8 for core screens, 7 for advanced ones) and a re-judge agrees.
- Also stop when three rounds in a row plateau; then rethink the screen rather than polish it.
- Ship exactly the build that was judged.

## Severity

| Level | Meaning |
|---|---|
| P0 | Blocks a task, or a gate fails (unreadable, keyboard dead end, wrong key shown) |
| P1 | Major: a frequent screen misleads or slows the player; a user would complain |
| P2 | Minor: a workaround exists, or the screen is a rare one |
| P3 | Polish |
