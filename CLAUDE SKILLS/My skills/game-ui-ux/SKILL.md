---
name: game-ui-ux
description: Numeric rulebook for game UI/UX - HUDs read during play, menus, settings and key rebinding, crosshair/loadout editors, briefings, tutorials and onboarding, per-shot feedback and hit markers, death recaps and kill-cams, results/progress screens after a set or round, coach or stats panels, accessibility (text size, contrast, colour-blindness, remapping, motion), UI motion timing, and blind screenshot reviews of game screens. Distilled from Celia Hodent's The Gamer's Brain, the Xbox Accessibility Guidelines, gameaccessibilityguidelines.com, the "Beyond the HUD" FPS thesis, Tilford's peripheral-vision HUD article, Riot's gameplay-clarity article, Swink's Game Feel, plus the user's web UI skills ported to games and Godot 4 C#. Use when building, reviewing or polishing any game screen, especially a PC shooter or aim-trainer UI; for web pages use ui-ux-rules instead.
---

# Game UI/UX rules

These are rules for game screens, written to be checked against a screen. They come from game UX research, accessibility guidelines and FPS HUD studies, not from web practice. Where web habits and game needs differ, this file says which wins.

**Default target:** a PC first-person shooter or aim trainer at 1920×1080, mouse and keyboard, with the player's eyes on the crosshair.

## Sources and tags

| Tag | Source |
|---|---|
| GB | Celia Hodent, *The Gamer's Brain* (2018), printed page numbers. Paraphrased; the book is not reproduced. |
| XAG | Xbox Accessibility Guidelines v3.2 (Microsoft), guideline numbers |
| GAG | gameaccessibilityguidelines.com, basic and intermediate items |
| BtH | Fagerholt & Lorentzon, *Beyond the HUD* (Chalmers / EA DICE, 2009), PDF pages |
| Tilford | B. Tilford, "Perceiving Without Looking: Designing HUDs for Peripheral Vision" (2016) |
| Riot | "VALORANT Shaders and Gameplay Clarity" (2020). Generic principles only; never copy that game's art (clean-room). |
| Swink | S. Swink, "Game Feel: The Secret Ingredient" (2007) |
| HF / HO | Hodent's free articles: the Fortnite UX analysis / the GDC 2016 onboarding notes |
| ag | awesome-gamedev-agent-skills (Apache-2.0, © 2026 Abhishek Barali and contributors), paraphrased |
| UIR / IMP | the user's `ui-ux-rules` / `impeccable` skills (web), ported |
| *default* | a reasoned default with no source number behind it |

## How to use

1. **Building a screen:** apply the core rules below, then open the reference file for the topic.
2. **Reviewing:** run the review workflow and then the pre-ship checklist at the end.
3. **Sources disagree:** follow "Conflicts resolved".
4. **The project wins.** A project's own recorded decisions and design spec override these defaults. For Tactics Trainer that means the repo's `docs/ui-identity.md` and the user's decisions in memory. Clean-room rules (LEGAL.md) override everything.

| Working on… | Read |
|---|---|
| HUD, glanceable status, per-shot feedback placement | `references/hud-readability.md` |
| Hit markers, sounds, juice, motion timing | `references/feedback-and-game-feel.md` |
| Menus, back/Esc, focus, settings, rebinding, editors, modals | `references/menus-navigation-settings.md` |
| Briefings, tutorials, hints, first run | `references/onboarding-and-learning.md` |
| Results cards, progress, coach panels, charts | `references/results-and-stats-screens.md` |
| Text size, contrast, colour-blindness, remap, flashes | `references/accessibility.md` |
| Genre conventions players expect | `references/competitive-shooter-conventions.md` |
| Scoring screenshots, heuristics, playtests | `references/judging.md`, then `references/review-rubric.md` |
| Writing it in Godot 4 C# | `references/godot-porting.md` |
| Each source's own top rules / glossary / raw conflicts | `references/core-rules-by-source.md`, `glossary.md`, `conflicts-raw.md` |

## Core rules

### 1. Reading during play (HUD)

- **Assume the eyes never leave the crosshair during a rep.** Anything more than about 2° away (about 75 px at 1080p on a 24″ screen) is peripheral: shape and hue fade there, while brightness, length and motion survive. [Tilford; GB p.23–24]
  - Edge items are one big number or one bar, never a phrase or a "125/200" string. [Tilford; GB p.24]
  - Show a bar or brightness for the glance, and the exact number beside it for a direct look. [Tilford; BtH p.117]
- **Nothing to read mid-rep.** A spatial task cuts language processing by more than half. Sentences go between reps. [GB p.53, p.57]
- **Put transient essentials near the point of focus.** Per-shot verdicts and warnings sit about 120–300 px from the crosshair, never on it; persistent status may sit at the edges. [GAG eye-line; GB p.110–111]
  - Nothing persistent goes inside the 75 px zone except the crosshair. *default*
- **Show an element permanently only if it is needed every moment.** Everything else pops in when relevant and leaves after. [BtH p.112–115; GB p.110–111]
  - Never remove the HUD for "immersion": make it context-sensitive instead. [GB p.110]
  - Persistent HUD covers at most about 6% of the screen. *default*
- **Keep it still.** The only moving thing gets looked at. Use one short flicker (pulse at most 3 Hz) for a change, and reserve the strongest cue for one state. [Tilford; BtH p.87]
  - At most 4 HUD widgets update during a rep. *default from GB p.52–55*
- **Space and shape neighbours apart.** The gap between peripheral elements is at least the element's height, and side-by-side items differ in shape (no two identical bars). [Tilford]
- **One shared style for every HUD element.** Testers faulted HUDs where each element had its own style. [BtH p.118]
- **Text over 3D always gets an outline or a dim plate.** Measure contrast against the worst background patch it can sit on. [XAG 102; GB p.118]
- **Damage and low health never take control away.** No blur, no full-screen fade, no darkened centre. Effects build at the edges (outer 15% *default*), show direction, and clear after 1–2 s. [BtH p.70; GB p.165]
- **Keep targets readable at every distance and every graphics preset.** HUD and effects never use the enemy-highlight colour. [Riot; GB p.120–121]

### 2. Feedback and timing

- **Every input answers within 100 ms (80 ms reads as instant).** Hit cues land on the confirm frame, not the click. [UIR motion; Swink; ag]
- **Every outcome gets its own form and its own sound.** Hit, headshot, kill, miss, too slow, refused: one meaning per sound, never reused. [GB p.116, p.122; XAG 103]
  - Hit marker 100–200 ms; kill confirm 300–500 ms with a different shape. *default*
- **A refusal says why** (out of ammo, not ready): a short text under the reticle plus a sound, never sound alone. [GB p.114, p.116]
- **Every failure names its cause and the fix.** Unexplained losses get blamed on the game. A death recap shows the cause, can be skipped with one key, and never forces a replay. [GB p.81, p.129–130, p.145–146; BtH p.63]
- **Rank simultaneous cues.** "You are being hurt" is top. A new per-shot message replaces the old one; no stale queue. [GB p.121–123]
- **No camera shake on the player's aim** in an aim trainer. Put juice on the target and the impact point. [Swink; BtH p.70; ag]
  - Flashes stay at 3 or fewer per second over 20% or more of the screen. [XAG 118]
- **Only report what's new.** Players tune out repeated identical messages; merge repeats ("×3"). [GB p.160]

### 3. Type, colour, contrast

- **Text read in play is at least 18 px body height at 1080p** (measured from the top of the tallest letter to the bottom of the lowest, which is not the engine's font size). [XAG 101]
  - With Inter or Barlow in Godot, that needs font_size of about 20–22; measure each font.
  - Text must scale to 200% without clipping.
  - Menu body text is 18–20 px; captions 15 px at the smallest, and never information the player needs.
- **Contrast:** 4.5:1 for text and small key visuals; 3:1 for large text (36 px or more), icons, focus rings and disabled text; 7:1 in a high-contrast mode. [XAG 102]
- **At most 3 fonts and 3 text tones per screen** (solid tones near 87/60/38% white). Sans serif. All caps only for short labels and headings. [GB p.118; UIR]
- **Type scale:** about 8 hand-picked sizes, steps of 1.2–1.25, 4–5 sizes on one screen, 2–3 weights. Changing numbers use tabular figures. [UIR]
- **Colour never carries meaning alone:** add shape, icon, text or position. Colour-blind presets go on the per-element colours (enemy, crosshair, hit), not a whole-screen filter. [XAG 103; GB p.132–133; GAG]
- **One accent colour, used where the player acts or must look.** Red means danger, damage or failure, and one meaning per screen; an improvement is never red. [GB p.120–121, p.53–54; UIR]
- **Group by spacing first:** the gap between groups is clearly larger than the gap inside one. Spacing uses a 4 px grid (4, 8, 12, 16, 24, 32, 48, 72). [GB p.28–31, p.119; UIR]
- **Dark surfaces:** near-black, never #000; higher elevation is a lighter surface; hairlines about 8% white; desaturated accents. [UIR]

### 4. Menus, navigation, settings

- **Menus are a stack.** Esc, the ✕, the Back button and pad cancel all call one back function, which resolves in this order:
  1. close a dialog
  2. cancel a key capture
  3. step back in a sub-screen
  4. close the menu, or open pause

  Never jump to a hard-coded home screen. [build-game-changelog; ag; XAG 112]
- **Always show where the player is** (active tab), and keep Back in the same place on every screen. [GB p.113; XAG 114]
- **Opening the menu in single-player pauses play.** Kill-cams and replays are pausable too. [XAG 108]
- **Focus:**
  - every screen focuses one control when it opens, and focus returns to the trigger when it closes;
  - Enter activates the focused primary button;
  - the focus style is distinct from hover;
  - modals trap focus, and the screen beneath ignores input. [ag; UIR; XAG 112]
- **Every action works from the keyboard alone with single presses.** Buttons act on mouse-up. [XAG 107, 112]
- **One key resumes play from any depth.** Play is never more than 2 clicks from launch. [APX; GAG]
- **At most 4 options per decision, 1 primary action plus 1–2 secondary.** Advanced settings sit behind one click (80/20). [IMP cognitive load; GB p.132–133]
- **Settings:**
  - live preview of what each setting changes; [XAG 114; GB p.143]
  - a per-setting reset, plus "reset all";
  - changed settings are saved and persist;
  - show the default or previous value beside an edited one; [GB p.13–14]
  - mouse-wheel scrolling never changes a slider by accident.
- **Rebinding:**
  - every action can be remapped, by physical key;
  - a conflict names both actions and offers swap, clear or cancel;
  - one route back can never be unbound;
  - "Esc cancels" is on screen during capture;
  - every prompt anywhere shows the current binding, never a hard-coded key. [XAG 107; ag]
- **Destructive actions:** undo for cheap ones, a confirm for irreversible ones, with the verb on both buttons and the buttons spaced apart. Leaving with unsaved changes warns about what will be lost. [GB p.130–131; UIR; XAG 115]
- **Labels are verb + object** ("Start drill", "Reset bindings"), never OK/Yes. Errors say what went wrong, then what to do. [IMP ux-writing; GB p.113–114]

### 5. Teaching and onboarding

- **At most 3 new things at once,** and at most 3 points on any briefing, card or tip. Start with the *why*. [GB p.39, p.183; HO]
- **Teach by doing, in context, when the skill is needed.** A card ends with the player doing the action. Instructions advance on input, never on a timer, and can be replayed. [GB p.40, p.88, p.167–168; GAG]
- **Teach only what's new to this audience.** Shooters already know WASD; teach the trainer's own instruments (error graph, coach, lab). [GB p.56, p.90]
- **Hints on demand or on struggle:** after about 5–10 s idle or 3 failed tries, in rising detail. Never force them on experts after the first session. [GB p.48, p.168; BtH p.63, p.88–90]
- **Plan for forgetting.** Players lose about 40% in 20 minutes, so show keys and graph legends in context (recognition over recall). [GB p.42, p.48–50]
- **Don't punish learners.** A clear fail state, an instant retry, nothing lost. Make the first set winnable. [GB p.85, p.169, p.171]
- **Text blocks:** at most 80 characters per line, line height at least 1.4, left-aligned; centre only 1–2-line titles. [XAG 101]

### 6. Results, progress, motivation

- **End every set with a results card, ordered:**
  1. the headline number;
  2. the change against the player's own last set and best;
  3. what improved;
  4. the next concrete goal and action ("Again", "Next drill").

  Compare players only with their own past. [GB p.37, p.81–82, p.141, p.145]
- **Current, last and best go side by side in one layout.** Every delta names its baseline. Units go on values; missing data shows a dash, so missing, zero and loading look different. [GB p.118; UIR]
- **Feedback on progress is the reward.** No XP, loot or random rewards. Celebrate only rare events (a personal best). A drop is reported neutrally, next to a fix. [GB p.63–67, p.79; UIR]
- **Praise names the feat** ("best clear: 6.2 s"), never talent or generic "nice". [GB p.68, p.151]
- **Results close on input, not a timer.** Ignore input for about 0.4 s after the card opens, so a held fire can't press a button. [XAG 116; *default*]
- **Charts:** bars start at zero, lines label themselves directly, one highlighted series, and series differ by marker, not hue alone. [UIR; XAG 103]

### 7. Motion

- Feedback under 100 ms. Small state changes 150–200 ms; entrances 200–250 ms with ease-out (quart or expo); exits about 75% of the entrance with ease-in. Stagger 50 ms per item, 300 ms total at most. [UIR; IMP]
- No bounce or overshoot on menus or HUD chrome. A reward pop (new best) may overshoot about 10% within 180 ms. [IMP; ag]
- Animate opacity and offsets, never sizes inside containers. Offer reduced motion (a 150–200 ms crossfade). [ag; IMP]

## Conflicts resolved

| Topic | One side | Other side | Use |
|---|---|---|---|
| Messages that fade | GB p.57: never auto-fade an important message | Per-shot HUD feedback must fade or it clutters; XAG 116 exempts core gameplay feedback | Instructions and anything to act on stay until done or dismissed. Per-shot verdicts fade after about 3 s, roll into a running tally, and are kept in the results card, never the only record. |
| Text floor | GAG: 28 px (TV guidance) | XAG 101: 18 px at 1080p on PC | 18 px body height for anything read in play on PC; corner numbers about 34 px or more for glance reading. |
| Red | Keep red for danger and failure (GB, UIR) | Shooters use red for enemies and damage | Red = your damage and failure. Enemy highlight is a separate, player-chosen colour (presets); HUD chrome never uses the enemy colour. |
| Confirm vs undo | Confirm destructive actions (GB, Nielsen) | Undo beats confirm dialogs that get clicked through (UIR) | Undo for cheap, frequent actions; confirm only for irreversible ones (reset all binds, delete history). |
| Bars vs exact numbers | Bars only in the periphery (Tilford) | Competitive players want exact values (BtH) | A bar or brightness for the glance plus the number beside it. |
| Camera shake | Swink: shake sells impact | Moving the view hurts aim (BtH, ag) | Never shake the aim; shake targets and impacts. |
| Overshoot | Ban bounce (IMP, UIR) | Back-ease for pops (ag) | None on chrome; at most 10% / 180 ms on reward pops only. |
| Durations | 300–500 ms modals (IMP) | 200–300 ms, under 150 ms in dense tools (UIR) | The shorter set: a fast-iteration trainer must never wait on its UI. |
| Hints | Guide explicitly (web) | Explicit aids lost on experience (BtH) | Prompts in the first session; later on demand, after idle or failure. |
| Customisation | More options is better (GB p.142) | Minimum workload, Hick's law | Good defaults, advanced settings one click deeper, a live preview. |
| Success rate | 25–75% retention band (GB p.171) | About 85% learning rule | Staircased drills target about 80%; the first set is always winnable. |
| Modals | A last resort (IMP) | A short focused decision (briefing) is fine | Single modals for short decisions, Esc closes them, never stacked. |
| Toast position | Web: bottom-right corner | Shot feedback belongs near the crosshair | Menu notices go in a corner; play feedback goes near the crosshair. |
| Gamification | Aim trainers use points and streaks | GB: badges erode intrinsic motivation | Personal bests and progress only; no XP, loot or streak penalties. |
| Text alignment | Games centre card text | XAG: left-align blocks | Centre only 1–2-line titles. |

## Review workflow (screenshots)

Full method, prompts and rubrics: `references/judging.md`.

1. **Capture** every screen and state at 1920×1080, 1920×1200 (16:10), 1440×1080 (4:3) and 2560×1080 (21:9), with HUD screens mid-rep.
2. **Gates (pass/fail), before any scoring:**
   - the smallest text is 18 px body height or more;
   - worst-background contrast is at least 4.5:1 or 3:1 as above;
   - grayscale keeps every state distinct;
   - a keyboard-only path works through launch → drill → rebind → quit;
   - no reading timers;
   - at most 3 flashes per second;
   - destructive actions are confirmable or undoable;
   - at most 3 new items per teaching moment.
3. **Letter test:** put a letter on each element and have a fresh judge say what it is and what it does, with no context. Every wrong answer is an issue. [GB p.179–180, p.196]
4. **Two blind judges** score each screen on a 5-part rubric (each part 0–2). Keep the lower total. Each judge also gives the biggest fault and the single best change. Re-judge before calling a bar met. [MengTo combat-polish method]
5. **Issues** get P0–P3 by severity times how central the feature is: a mild fault in a core screen outranks a bad one in an advanced corner. [GB p.104; IMP]
   - **Goal diagnosis** for each one:
     - the goal is missing (a design issue);
     - it exists but isn't found (clarity);
     - it's found but misread (form follows function);
     - it's understood but not valued (engage-ability). [GB p.141]
6. **Hodent's pillars** give the overall score, each 0–2: the 7 usability pillars (signs and feedback, clarity, form follows function, consistency, minimum workload, error prevention, flexibility) and the 3 engage-ability pillars (motivation, emotion, game flow). [GB p.221–222]

## Pre-ship checklist

- [ ] With eyes on the crosshair, health, ammo and the last shot's verdict can be read from brightness, length or shape alone.
- [ ] Nothing persistent sits within 75 px of the crosshair; transient feedback sits 120–300 px from it.
- [ ] No sentence must be read during a rep; instructions wait for a calm moment and stay until done.
- [ ] Text read during play is at least 18 px body height at 1080p; contrast is at least 4.5:1 against the worst background; there are outlines or plates over 3D.
- [ ] No meaning carried by colour alone; red means only danger or failure; HUD never uses the enemy colour.
- [ ] Every outcome has a distinct visual and sound, lands within 100 ms, and every failure names its cause.
- [ ] Esc, ✕ and Back all go back one level through one stack; the menu pauses single-player play.
- [ ] Every screen opens with something focused; Enter triggers the primary button; keyboard alone works.
- [ ] Every key shown on screen is read from the current bindings.
- [ ] Each decision offers at most 4 options and one primary action; the next action is obvious on every screen.
- [ ] Briefings and cards make at most 3 points, open with the why, and advance on input.
- [ ] Results show headline, last, best, the change, and the next action; they close on input; no XP or loot.
- [ ] One type scale (4–5 sizes per screen), one spacing grid, one panel style, one key-cap style, tabular numbers.
- [ ] Layout holds at 16:9, 16:10, 4:3 and 21:9, and at interface scales from 80% to 130%.
- [ ] Motion: under 100 ms feedback, 200–250 ms entrances, no bounce on chrome, a reduced-motion option, at most 3 flashes per second.
- [ ] Destructive actions are undoable or confirmed; unsaved changes are guarded; reset to defaults exists.
- [ ] Blind judges' lower score meets the bar on each screen; P0 and P1 issues are closed.

## Godot quick map

Full table: `references/godot-porting.md`.

| Need | Godot 4 C# |
|---|---|
| 1 px at 1080p | the `canvas_items` stretch on a 1920×1080 base |
| UI scale | `GetWindow().ContentScaleFactor` |
| Tokens | one static class plus a code-built `Theme` set on each root (Theme flows to children); avoid per-node overrides |
| Tabular figures | `new FontVariation { BaseFont = f, OpentypeFeatures = new() { { "tnum", 1 } } }` |
| Outline over 3D | the Label's `outline_size` + `font_outline_color`, or `LabelSettings` |
| Focus | `FocusMode.All` + a `focus` StyleBox (`DrawCenter = false`, a border, `ExpandMargin 2`); `GrabFocus()` on open |
| Modal blocking | the screen beneath gets `FocusBehaviorRecursive = Disabled` and `MouseBehaviorRecursive = Disabled` (4.5+) |
| Motion | `CreateTween().TweenProperty(n, "modulate:a", 1f, 0.2).SetTrans(Quart).SetEase(Out)`; UI tweens `SetIgnoreTimeScale(true)` |
| One back key | `_UnhandledInput` on `ui_cancel`, then `GetViewport().SetInputAsHandled()` so one Esc closes one layer |
