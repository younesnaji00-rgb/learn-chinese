# Onboarding, teaching and learning

Source notes, grouped by source. Every rule is paraphrased (no passages copied) and cited; numbers marked *default, not from source* are reasoned defaults, not findings. SKILL.md holds the merged rules and resolves the conflicts between these notes; read this file for the detail behind a rule. Tags: {aim} matters most for a fast FPS / aim-trainer HUD, {menu} for menus and settings.

## The Gamer's Brain, ch. 10–11: game UX and the usability pillars [GB]
- Clear inviting signs and self-explaining forms replace tutorial text, and save on translation. [GB p.117, p.124]
- Show the relevant keys on screen in context, so players recognise rather than recall them. Show a picture of the device with the key lit, not a bare key name. [GB p.113, p.128]
- During onboarding, spend the player's working memory on the mechanic being taught and strip out everything else. [GB p.129]
- Avoid large blocks of text. Give the overall goal early and short-term goals throughout. Never let players get stuck or lost. [GB p.114]
- Low workload applies only to tasks outside the core challenge. The core skill should take effort, because deeper processing means better retention. TT: aiming is the work; menus must cost nothing. [GB p.129] {aim}
- The team suffers the curse of knowledge: you can't see your own game's confusing parts. Watch new players play without guidance. [GB p.104, p.112, p.125]

## The Gamer's Brain, ch. 1–9: perception, memory, attention, motivation, learning [GB]
- Write an onboarding plan. List everything there is to learn and rank it by importance and how new it is. Teach the top items by doing, with reminders. Lower items get always-visible aids or are safe to forget. [GB p.50, p.90]
- Skip teaching what the audience knows, such as shooting. Spend teaching on what is new: the error graph, the sensitivity lab, the coach. [GB p.56, p.90]
- Players overestimate themselves, skip tutorials, and then blame the game. Build teaching into the first use of each feature. [GB p.92]
- One idea per card. Never chain text pages: crammed teaching is not retained. [GB p.88]
- State why each feature, goal and reward matters. [GB p.71–72]
- No text alongside a voice that says something different. Loading screens show at most 1 tip (default). [GB p.57]
- If the player is idle for about 10 s or fails 3 tries, show a reminder (GB gives no delay; default). [GB p.48]
- Returning players have lost some skill. Offer a warm-up, and don't judge the first set against their peak. [GB p.42, p.48]
- Put reading-heavy content (coach notes, long reports) after effort, as a break, not at session start. [GB p.54]
- Repeat key teaching in different contexts. Skill learned in one context does not transfer automatically, so make drills resemble the target game (inference). [GB p.12, p.86]

## The Gamer's Brain, ch. 12–17: engage-ability, onboarding, user research [GB]
- Make first use easy and rewarding. About 20% of free-to-play players leave within the first hour. [GB p.164, p.180]
- Give the meaningful reason, not the mechanical one ("you lose duels because your first shot is late"). [GB p.149]
- While teaching a key mechanic, strip other distractions from the screen. [GB p.168]
- Keep an onboarding table, one row per thing to learn:

  | Column | What to put in it |
  |---|---|
  | Category | system it belongs to |
  | Priority | 0 = critical … 3 = fine if never found |
  | When | 1 = first session or first 15 min |
  | Order | a unique position |
  | Difficulty | simple / moderate / hard |
  | Why | the reason it matters to the player |
  | How | by doing, contextual hint, or UI only |

  Sort by order and look for clusters of hard items. Teach simple items with dynamic hints. Teach hard items by doing, and repeat them later. [GB p.180–183]
- Keep tutorials even for experts: they say they don't need them, yet tests show they miss key elements. [GB p.168]
- Once a skill is mastered, real failure is fine as long as its cause is understood. [GB p.169]

## FPS HUD sources: Beyond the HUD [BtH], Tilford, Riot clarity, Swink, Stonehouse
- Teach in a separate tutorial, not with persistent "Press X" prompts. Hardcore testers accepted prompts only early; casual players (~2 h a week) wanted them throughout [BtH p.67, p.72, p.118–119]. Default: prompts in the first session, opt-in afterwards.
- Novices learn each HUD element by looking straight at it; peripheral reading comes later. Introduce each element once, centrally [Tilford §conclusion].
- Expect a demonstrated action to be forgotten within 5–10 minutes: testers missed one they had done in the tutorial that recently [BtH p.69]. Re-cue it where it is needed.
- Escalate hints on request: 1) point the view, 2) highlight the goal, 3) highlight every step [BtH p.88–90]. Too much too early feels controlling; too little confuses [BtH p.88].
- Demonstrate rather than tell. Multiplayer players learn largely by watching opponents [BtH p.91].
- Explicit aids won on usability but lost on experience [BtH p.68]. Measure the two separately.

## Accessibility and onboarding: XAG, GAG, AbleGamers APX, Hodent articles [HF]/[HO]
- Onboarding's four jobs: deliver the core message, remove barriers, teach core mechanics, set goals and a progression path. [HO "Why onboarding matters"]
- Unfamiliar controls count as one of the 3 items; never layer instructions over action. [HO "Cognitive load"; HF §Attention]
- Text and voice alone are shallow: Fortnite testers forgot how to repair weapons. Make the player act. [HO "Depth of processing"]
- Spaced, varied repetition: still targets → moving → partly hidden → moving while dodging. [HO "Repetition and spacing"] {aim}
- Plan reminders: meaningless material drops to ~60% after ~20 min and ~30% after a day; a tester forgot the crafting key ~20 min after learning it. [HF §Memory; HO] Let players recall controls during play. [GAG I: reminder of controls] {aim}
- Fail-free practice space; tutorials skippable, replayable from the menu, resettable, never audio-only. [APX Training Ground; GAG I: practice without failure]
- Instructions advance on input, never on a timer, and can be replayed. [GAG B: own pace; XAG 116]
- Text blocks: ≤80 characters per line; line spacing ≥1.5; paragraph spacing ≥2× line spacing; letter spacing ≥0.12× and word spacing ≥0.16× font size; sentence case; left-aligned. [XAG 101 §Text spacing, §Case and alignment]
- Good signifiers cut tutorial text; experts over-explain (curse of knowledge). [HO "Affordances", "Loading screens"]
- Gentle early difficulty: players who died during Fortnite onboarding quit more. [HO "Punishment"]
- Test by asking what an element is, how to use it, why it matters; never "was it clear?" (most say yes, then can't explain). [HO "Teach the why"]

## Installed skills: ui-ux-rules, impeccable, design-critique, ux-copy, MengTo game skills, awesome-gamedev-agent-skills [ag]

- First run: at most one question, then into the product. One coach mark at a time; after about 3 tooltips players stop reading. Keep Skip in the same corner on every step, and remember progress. {menu} [ui-ux-rules/navigation.md]
- Teach through action and one concept at a time; progressive disclosure. [ux-copy/SKILL.md] [impeccable/cognitive-load.md]
- Never make the player carry information from a previous screen to act on the current one. Count items per group, 4 or fewer. [impeccable/cognitive-load.md]
- Empty state = what this is + why it's empty + one action to start. [ux-copy/SKILL.md] [ui-ux-rules/feedback-states.md]
- Show key prompts for the last-used device and swap them without a restart. [ag/input-systems/SKILL.md]
- Show a shortcut tip after 3 mouse uses of an action, never on first use. [ui-ux-rules/navigation.md]
- Use progress bars only for outcomes the player wants; an unfinished bar pulls them back. [ui-ux-rules/css-systems-psychology.md]

