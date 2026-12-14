# Results, progress and stats screens

Source notes, grouped by source. Every rule is paraphrased (no passages copied) and cited; numbers marked *default, not from source* are reasoned defaults, not findings. SKILL.md holds the merged rules and resolves the conflicts between these notes; read this file for the detail behind a rule. Tags: {aim} matters most for a fast FPS / aim-trainer HUD, {menu} for menus and settings.

## The Gamer's Brain, ch. 10–11: game UX and the usability pillars [GB]
- Lay out current, previous and best results in the same layout, side by side. [GB p.118]
- Use bars to show strengths and weaknesses at a glance, and bullets for takeaways. [GB p.118]
- Every finding names its cause in plain words and suggests a fix. Unexplained failure gets blamed on the game. TT: coach panel, death timeline. [GB p.113–114, p.129–130]
- End with a concrete short-term goal for the next set. [GB p.114]
- (Motivation and reward are in ch.12, not covered here.)

## The Gamer's Brain, ch. 1–9: perception, memory, attention, motivation, learning [GB]
- Open with the headline number and close with the next action. [GB p.37]
- Praise effort and process, never talent. [GB p.68]
- Rewards should confirm competence. Announced rewards for simply practising ("+50 XP") erode the wish to practise for its own sake. [GB p.65–67]
- Losses weigh more than equal gains (loss aversion), so report a drop neutrally, next to a fix. [GB p.79]
- Give every set something positive, such as the best shot or a personal record. [GB p.81–82]
- Mark changes since the last set with delta arrows (default). [GB p.37]
- Show how the score is computed. Scoring that looks arbitrary feels unfair (inference). [GB p.79, p.81]
- No random loot-style rewards. GB likens them to gambling, and they blur competence feedback. [GB p.63–64]

## The Gamer's Brain, ch. 12–17: engage-ability, onboarding, user research [GB]
- End each set with a results card that shows:
  - the change in each metric against the player's own average or best
  - the goal closest to completion
  - the next concrete goal

  A reward should start the next goal, not end the loop. [GB p.141, p.145, p.151]
- Celebrate several metrics, so different kinds of players feel competent. [GB p.145]
- After a loss, reframe it: show what the player did best or where they improved (cognitive reappraisal). [GB p.145]
- Performance-based rewards express mastery best but can feel controlling. Present them as information, not gates (applied). [GB p.150–151]
- Use points and badges only as immediate feedback on progress, never as the reason to practise. [GB p.225]
- In social-casino data, players who won 25–75% of the time stayed longest, and losing the first games hurt retention. Make the first set winnable. [GB p.171]

## FPS HUD sources: Beyond the HUD [BtH], Tilford, Riot clarity, Swink, Stonehouse
- Show time and speed as plain overlay digits in score modes, plus a ghost of the player's best run [BtH p.41–42]. {aim}
- Goals give a mechanic meaning. Quick throwaway goals show whether a drill has depth [Swink §Rules].
- Pacing reference: a classic platformer gives a new objective about every 5 min, a new area every 30 min and a boss every 1–2 h [Swink §intro]. Default: a results card at least every 5 min of reps (derived).
- After a death, let the player request the replay or breakdown and allow skipping; never force it. Testers praised an aid that "doesn't force you" [BtH p.118, p.63]. {aim}
  - Show the opponent's action; it teaches by demonstration [BtH p.91].
  - Put the detail on a paused screen [BtH p.115].
  - The kill-cam is a brief "camera possession" [BtH p.114].

## Accessibility and onboarding: XAG, GAG, AbleGamers APX, Hodent articles [HF]/[HO]
- Show what went wrong so failure teaches. [HF §Game flow] {aim}
- Visible progress (bars, improvement) feeds competence; keep short-, mid- and long-term goals visible without overload. [HF §Motivation; HO "Motivation"]
- Usable rewards beat generic praise ("tutorial complete"); show the lock before the key; empty slots tease what's next. [HO "Motivation"]
- Bars that speed up near the end feel shorter than ones that stall. [HO "Loading screens"]
- Charts (applying XAG): separate series by marker, dash or direct label, not hue alone; lines ≥3:1, small marks and axis text ≥4.5:1. [XAG 102, 103]
- Results cards close on input, not a timer. [XAG 116]

## Installed skills: ui-ux-rules, impeccable, design-critique, ux-copy, MengTo game skills, awesome-gamedev-agent-skills [ag]

- Build the screen around the player's questions (How did I do? Better than before? What do I fix next?), one section each. [ui-ux-rules/dashboards-data.md]
- Put related time series (error graph, speed, deaths) on one shared time axis with a marked "now" or event line. {aim} [ui-ux-rules/dashboards-data.md]
- Sort coach findings by priority, say what is wrong and for what, and offer the likely fix as one button. [ui-ux-rules/dashboards-data.md]
- Numbers: right-aligned and tabular, decimals aligned, large values abbreviated. Show a dash for missing data, so missing, zero and loading look different. [ui-ux-rules/layout-type-color.md] [ui-ux-rules/dashboards-data.md]
- Success copy says exactly what happened and offers the next step ("Run again", "Next drill"). Celebrate only rare events (a personal best), never every set. [ui-ux-rules/feedback-states.md]
- The ending is what players remember: make the results card a deliberate peak, and never end a set on an error. [ui-ux-rules/css-systems-psychology.md]
- Charts: no 3D, heavy grids or shadows. Bars compare values, lines show change over time. Aim for slopes near 45°. [ui-ux-rules/dashboards-data.md]

