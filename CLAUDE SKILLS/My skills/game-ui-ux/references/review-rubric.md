# Review methods and rubrics (source notes)

Source notes, grouped by source. Every rule is paraphrased (no passages copied) and cited; numbers marked *default, not from source* are reasoned defaults, not findings. SKILL.md holds the merged rules and resolves the conflicts between these notes; read this file for the detail behind a rule. Tags: {aim} matters most for a fast FPS / aim-trainer HUD, {menu} for menus and settings.

## The Gamer's Brain, ch. 10–11: game UX and the usability pillars [GB]
**Method**
1. First ask whether the friction is intended. Difficulty, panic or hidden enemies that the design wants are not usability issues. [GB p.100, p.102, p.110]
2. Walk each screenshot through the seven pillars below, optionally cross-checking Nielsen's ten heuristics. Heuristics are evaluation tools for an expert reviewer; the pillars are the team's shared language. [GB p.112–115]
3. Score each issue: priority = severity × feature importance. [GB p.104] The source gives no scale. Default: severity 0–4 (0 none, 1 cosmetic, 2 minor, 3 major, 4 blocker) × importance 3/2/1 (core/secondary/advanced) (default, not from source).
4. A screenshot can't show timing, sound or error paths. Flag these "check live" (default, not from source).
5. Confirm with unguided playtests. An error many players make means the design invites it. [GB p.112, p.130–131]
6. Icon test: show one icon per page in random order to a representative sample, and ask first what it looks like, then what it does. Wrong look → redraw it. Right look but wrong function → change the metaphor. [GB p.124–125]

**1. Signs and feedback**: every state and every action has a perceptible cue. Status signs report state, inviting signs prompt an action, feedback answers an input. [GB p.115–117]
- Checks: each control shows hover, pressed and disabled states (default, not from source); each HUD value changes on the action that changes it; refusals say why; urgent states escalate; Play shows loading.
- Violations: a button with no pressed state; a key press with no response; a refusal shown only by sound; a health bar with no low state; per-shot text far from the crosshair.

**2. Clarity**: signs are perceptible and decodable at a glance: contrast, legible type, hierarchy, grouping, no noise. [GB p.117–121]
- Checks: text sits on a panel; ≤3 fonts and ≤3 text colours; one clear primary item per screen (default, not from source); grouping comes from spacing; red is kept for critical signals; nothing irrelevant is shown.
- Violations: text over the 3D scene; all-caps paragraphs; decorative fonts; red everywhere; even spacing across unrelated groups; prose where bullets or bars would do.

**3. Form follows function**: an element's look tells what it is and how to use it. [GB p.123–125]
- Checks: clickable things look clickable and static things don't; icon metaphors match their function (a magnifier could be read as "search" when it means "zoom").
- Violations: labels styled as buttons or the reverse; a slider that looks like a progress bar; false affordances; icons with two readings.

**4. Consistency**: the same form always means the same behaviour, across controls, navigation, signs and genre conventions. [GB p.125–127]
- Checks: back sits in the same place and on the same key everywhere; each colour keeps one meaning; one quantity keeps one unit and format; one job uses one component.
- Violations: green means "good" on one chart and "selected" on another; ms in one panel and s in another; two different-looking readouts for the same stat.

**5. Minimum workload**: cut the attention, memory and physical effort spent outside the intended challenge. [GB p.127–129]
- Checks: frequent tweaks take ≤2 inputs (default, not from source); relevant keys are shown in place; nothing has to be remembered from one screen to the next; few options per view.
- Violations: confirm at the far corner from select; instructions shown once and needed later; deep tab-hopping for common settings.

**6. Error prevention and recovery**: design out avoidable mistakes, and make the rest cheap to undo. [GB p.129–131]
- Checks: destructive actions are confirmed or undoable; opposite buttons are apart; leaving with unsaved changes is guarded; there is a per-setting reset to default; retry restarts close to the failure.
- Violations: Delete next to Save; Esc silently discards an edited crosshair; a rebind silently unbinds another key; no "reset defaults".

**7. Flexibility**: players can tailor controls, text, colours and difficulty, with sensible defaults. [GB p.131–133]
- Checks: full remap; text scale; colour options that are never the only cue; options surfaced at first launch; advanced widgets opt-in.
- Violations: colour-only encoding; fixed small text; options buried; every advanced panel on by default.

## The Gamer's Brain, ch. 1–9: perception, memory, attention, motivation, learning [GB]
One point per "yes"; 0 is clean. Items 1–4 block release for HUD screens.
1. Text to read during a rep?
2. Information needed mid-rep that requires looking away from the crosshair?
3. Meaning carried by colour only, or by one sense only?
4. An important message that fades on a timer?
5. More than 3 new items on one screen or card?
6. Spacing that disagrees with the grouping or reading order?
7. Clickable and static elements that look alike?
8. "…" on a screen that waits for input?
9. A colour that contradicts its label?
10. Results missing the own-past comparison, the headline-first/next-action-last order, or the cause of a loss?
11. Changes since the last visit left unflagged?
12. Failure while learning costing more than an instant retry?
13. A goal or reward without its "why"?
14. Animation just before a spawn, away from the target?

Methods: an icon description survey, plus watching new players' gaze, behaviour and what they recall. [GB p.26, p.56]

## The Gamer's Brain, ch. 12–17: engage-ability, onboarding, user research [GB]
- **Goal diagnosis:**
  - the goal is missing → design issue
  - it exists but isn't found → clarity issue
  - it's found but misread → form-follows-function issue
  - it's understood but not valued → engage-ability issue

  [GB p.141]
- **Pillars:** score 0–2 each (the 0–2 scale is a default, not from the source). [GB p.221–222]
  - usability: signs and feedback, clarity, form follows function, consistency, minimum workload, error prevention and recovery, flexibility
  - engage-ability: motivation, emotion, game flow
- **GameFlow:** concentration, challenge, player skills, control, clear goals, feedback, immersion, social. [GB p.162]
- **Screenshot test (AI or human):** put a letter on each HUD element and have the reviewer say what each does with no context. Every wrong answer is an issue. [GB p.179–180, p.196]
- **Severity:** critical, medium or low, set by how much it blocks the player, how frustrating it is, and whether it hits a core feature. [GB p.195]
- **Report:** headline, detail, screenshot or clip, fix options (not orders), what works, and what's fixed since last time. Summarise the top 5 issues. [GB p.195, p.210]
- **Cheap tests:**
  - Think-aloud, one on one, about 6 people. Tell them the software is being tested, not them. Answer questions with "what do you think?" and echo their last words when they trail off. Time-to-figure-out matters more than success. [GB p.191]
  - Task analysis: time and error count per task, for example "rebind crouch". The source recommends 15 people. [GB p.190–191]
  - RITE: fix after each tester and retest with a new person. [GB p.197]
  - Heuristic review for rough builds. It never replaces watching players. [GB p.196–197]
  - Testers must match the audience and must not be friends or family. [GB p.189, p.198]
  - Record with OBS, a key overlay and a clock. Don't trust facial expressions. [GB p.193]
  - Note behaviour, not guessed intent: "stayed 40 s on the settings tab", not "settings confusing". [GB p.189]
- **Surveys:** one question per item, no leading wording, 7-point Likert (5 for small samples), the top 3 likes and dislikes with reasons. Keep them short and show a progress bar. [GB p.195–196]
  - Example items: I wanted to reach the goals; I felt progress, mastery and control; my choices mattered; the difficulty was right. [GB p.196]
- **Log:**
  - hits/shots, deaths by cause, start and end events per drill or set [GB p.207]
  - each feature: used or not, when, in what context [GB p.206]
  - (applied) time per screen, back presses, settings reverted, briefing and kill-cam skip rates, the rep where players quit
- **Analyse:**
  - Check spread, not only means. [GB p.201]
  - Correlation is not causation. [GB p.201]
  - Telemetry says what; observation says why. [GB p.201, p.205]
  - Survey responders skew toward the most engaged players. [GB p.202]
  - An 80% confidence interval is good enough to pick a default. [GB p.188]
  - Be data-informed, not data-driven. [GB p.204]

## FPS HUD sources: Beyond the HUD [BtH], Tilford, Riot clarity, Swink, Stonehouse
Score each item 0–2 on a screenshot or short clip:
1. **Fixation test**: with eyes on the crosshair, health and ammo state can be read from brightness or length alone [Tilford]
2. **No strings**: no more than one glyph outside the 75 px zone [Tilford]
3. **Distinct neighbours**: adjacent elements differ in shape and are spaced at least their height apart [Tilford]
4. **Stillness**: with nothing changing, nothing moves [Tilford; BtH p.87]
5. **One alert**: only one state uses the strongest cue [Tilford]
6. **Damage keeps control**: no blur and no centre darkening [BtH p.70]
7. **Vehicle fit**: each element is justified as permanent, pop-in, dynamic or filter [BtH p.112–115]
8. **Style unity**: one style across the HUD [BtH p.118]
9. **Target pop**: the farthest target separates clearly from the background [Riot]
10. **Settings parity**: low and high presets show the same gameplay information [Riot]
11. **Latency**: the hit cue lands on the confirm frame [Swink; default]
12. **Hints on demand**: no unrequested instruction text after the first session [BtH p.63, p.72]

Process: 5 testers per round, 3 rounds; about 5 users find roughly 85% of problems [BtH p.27–28]. Rank variants on usability and on experience separately [BtH p.68].

## Accessibility and onboarding: XAG, GAG, AbleGamers APX, Hodent articles [HF]/[HO]
Pass/fail: (1) smallest text ≥18 px body height; (2) worst-background contrast meets 4.5/3/7:1; (3) grayscale or colour-blind simulation keeps every state distinct; (4) keyboard-only single presses: launch → drill → rebind → quit; (5) no reading timer, or adjustable ≥10×; (6) no flash >3/s over ≥20% of screen; (7) destructive actions confirmable/undoable, reset exists; (8) ≤3 new items per teaching moment, ≤3 points per briefing; (9) testers explain what/how/why. Then score Hodent's 7 usability heuristics + 3 engage-ability pillars 0–2 each, max 20 (scale is a default, not from source). [HF §Game UX framework]

## Installed skills: ui-ux-rules, impeccable, design-critique, ux-copy, MengTo game skills, awesome-gamedev-agent-skills [ag]

**Nielsen score.** [impeccable/heuristics-scoring.md]
- Score each of the 10 heuristics 0-4, for a total out of 40.
- Bands: 36-40 Excellent, 28-35 Good, 20-27 Acceptable, 12-19 Poor, 0-11 Critical. Most real interfaces land at 20-32.
- A 4 means genuinely excellent.

**Severity.** [impeccable/heuristics-scoring.md]
- P0 blocks the task; P1 is major (fix before release); P2 is minor (a workaround exists); P3 is polish.
- If a user would contact support about it, it is at least P1.

**Technical audit.** Five dimensions scored 0-4, total /20: accessibility, performance, responsive, theming, anti-patterns. Bands: 18-20, 14-17, 10-13, 6-9, 0-5. [impeccable/audit.md]

**Cognitive-load checklist.** [impeccable/cognitive-load.md]
- 8 items: single focus, chunking, grouping, hierarchy, one thing at a time, 4 or fewer choices, no memory bridge, progressive disclosure.
- 0-1 failures = low load, 2-3 = moderate, 4+ = critical.

**Critique format.** [impeccable/critique.md] [design-critique/SKILL.md]
- Start with a 2-second first impression: what draws the eye first, and should it?
- Then 2-3 strengths and 3-5 priority issues, each with P-tag, what, why it matters, and a concrete fix.
- Add persona red flags (power user, first-timer) and a few open questions.
- Be specific ("the ammo counter", not "some elements"); don't soften.

**Two independent assessments.** [impeccable/critique.md]
- A is a design review; B is deterministic evidence.
- Neither sees the other's output, and A finishes before B's results enter the synthesis.
- Godot version: B = a headless layout and focus test, nothing off-screen and something focused at each size. [ag/godot-ui-control/SKILL.md]

**Polish triage.** [impeccable/polish.md]
- Name each drift's root cause: a missing token, a one-off where a shared component exists, or a flow that doesn't match its neighbours.
- Fix functional issues before cosmetic ones.
- A clean automated check proves nothing about quality.

**Blind two-judge screenshot scoring.** [combat-skill-polish/SKILL.md] [combat-skill-polish/judge-prompt.md] [combat-skill-polish/rubric-readability.md] scripts `judge-set.py`, `merge.py`

1. **Capture on a stopped, stepped clock.** Freeze game time and advance 0.05 s per frame; after each step wait for a rendered frame, then shoot. Even a loaded machine then gives evenly spaced frames.
   - Stage the scene so subject and result sit clear of overlays, in a fixed crop.
   - Make a contact strip of 16 frames plus 3 tail frames for the aftermath, plus a close-up of the key frames.
   - Never edit served files mid-capture.
   - For a static HUD, one frame per screen size can replace the strip (default, not from source).
2. **Anonymise.** Copy the images under neutral ids (`<round>-NN`), shuffled with the round name as seed. Write a list file (path + what it is + what it should do) and keep a private key file.
3. **Judge.** Use two fresh general-purpose subagents, launched in parallel.
   - Each gets the rubric path and the list path only, and must open no other file (no code, keys, scores or other judges' files).
   - The two prompts are worded differently but ask the same thing.
   - Each judge opens every image, scores 5 parts 0-2 (halves allowed) for a total out of 10, is strict and never rounds up.
   - The reply is only a JSON array of `{id, p1..p5, total, fault, next}`, where fault and next are one sentence each.
4. **Merge.** Keep the **lower** total for each item and log both totals plus the lower judge's fault. Save every reply. Never score your own captures.
5. **Calibrate.** Judge spread is about ±0.5-1. Before calling a bar met, re-judge or mix in an old calibration image; one lucky round is not a pass.
6. **Iterate.** The judges' "next" lines are the work list; do first what both name. Stop when the lower score meets the bar and a re-judge agrees, or when scores plateau for several rounds. Ship exactly the version that was judged.
7. **Anchors and reporting.** 10 best-in-class; 8 polished with only nits; 6 works and reads clearly but rough; 5 the idea is there but distracts; 3-4 clearly wrong; 1-2 barely works. Always name the rubric with a score: "Ammo HUD 5 → 7 (HUD readability, two blind judges, lower kept)".
   - Suggested HUD parts, each 0-2 (default, not from source; adapted from the five-part combat rubric):
     - reads at a glance;
     - hierarchy;
     - legible over the scene;
     - feedback timing and cause;
     - keeps the crosshair zone clear.

