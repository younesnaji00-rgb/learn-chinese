# Menus, navigation and settings

Source notes, grouped by source. Every rule is paraphrased (no passages copied) and cited; numbers marked *default, not from source* are reasoned defaults, not findings. SKILL.md holds the merged rules and resolves the conflicts between these notes; read this file for the detail behind a rule. Tags: {aim} matters most for a fast FPS / aim-trainer HUD, {menu} for menus and settings.

## The Gamer's Brain, ch. 10–11: game UX and the usability pillars [GB]
- After Play, show a loading state at once. [GB p.112] {menu}
- Always show where the player is (active tab, breadcrumb trail). [GB p.113] {menu}
- Back/cancel follows the platform convention on every screen. The source's example is a console button; on PC, Esc and a back button in a fixed spot (default, not from source). [GB p.113] {menu}
- Keep the home screen especially sparse. [GB p.113] {menu}
- Make click targets large, and don't crowd them together. Screen-edge targets are faster to hit because the cursor stops at the edge. [GB p.99] {menu}
- Make typing the action's name the confirmation for the most destructive actions (e.g. deleting a profile). [GB p.130] {menu}
- Never let players leave with unsaved work; say what will be lost. TT: "this set's 7 reps won't be saved". [GB p.131] {menu}
- State the cost of quitting before the player quits. If they bypassed the warning (e.g. by force-closing), show it at next launch. [GB p.131]
- Error messages use plain words: what went wrong, then what to do. TT, rebinding: "F is already Reload: swap or cancel". [GB p.113–114] {menu}
- Offer contextual "?" help, and collect every tip shown into one page players can look up. [GB p.114] {menu}
- Don't lock modes behind progress without a reason. [GB p.132]

## The Gamer's Brain, ch. 1–9: perception, memory, attention, motivation, learning [GB]
- Spend the player's mental effort on drills, not on decoding menus, controls or icons. [GB p.17] {menu}
- Make spacing match the reading order. In one shooter's skill tree, the spacing suggested columns while the path ran along rows. [GB p.29–31] {menu}
- Clickable elements look raised (depth, shadow); static ones look flat. [GB p.31] {menu}
- PC players don't expect hold-to-confirm. If a hold is needed, write "Hold" and show a filling ring. [GB p.25] {menu}
- Pair an unclear icon with a word. [GB p.43] {menu}
- Show the bound key where the action is prompted. [GB p.48–49] {menu}
- Put the most important item first and the next most important last (primacy and recency). [GB p.37] {menu}
- Show the previous or default value beside an edited one. People judge by comparison (anchoring). [GB p.13–14] {menu}

## The Gamer's Brain, ch. 12–17: engage-ability, onboarding, user research [GB]
- While the player chooses, show what the choice is for. Afterwards, show its effect: live crosshair preview, sensitivity shown in physical units (applied). [GB p.143] {menu}
- Customisation is worth most for what the player sees constantly (crosshair, HUD). First-person cosmetics only pay off if a replay shows them. [GB p.143] {menu}
- Guide autonomy with good defaults. Unguided freedom leaves players confused. [GB p.143] {menu}
- Put deep or complex options in a less prominent place, or introduce them later. [GB p.177] {menu}
- Avoid tap-vs-hold double bindings, because hidden rules need tutorials. [GB p.217–218] {menu}
- Offer sort, filter, compare and pin in lists, and make click targets large (Fitts). [GB p.179] {menu}
- To make a wait feel shorter: animate the progress bar, make it speed up rather than stall, and give the player something to do. [GB p.183]
- Before adding a feature, ask why the player would care. [GB p.216]

## FPS HUD sources: Beyond the HUD [BtH], Tilford, Riot clarity, Swink, Stonehouse
- Resume straight into the last activity instead of a start screen [BtH p.47]. Default: one-click "repeat last drill". {menu}
- Use natural mappings, input that physically matches its effect, to cut instructions [Swink §Input]. {menu}
- Put dense, study-type information on a paused screen, not the live HUD [BtH p.115]. {menu}
- Label which graphics settings are cosmetic. None may change what the player can see of targets [Riot §Competitive integrity]. {menu}

## Accessibility and onboarding: XAG, GAG, AbleGamers APX, Hodent articles [HF]/[HO]
- First launch: open on display/accessibility settings, or make every default meet the floors above; honour OS high-contrast state if readable. [XAG 112, 102] {menu}
- Focus order follows the visual layout and re-flows when UI scale changes. [XAG 112] {menu}
- The input that enters a control can leave it; input-capturing modes (key capture) state the exit on screen ("Esc cancels"). [XAG 112] {menu}
- Same function = same icon, label and key everywhere. [XAG 114] {menu}
- Label beside its control or inside the same focus highlight; one line of help for the focused setting. [XAG 114] {menu}
- Always show location (title, active tab); never switch screens without player action, else announce it. [XAG 114] {menu}
- Long lists (drills, binds) get a second route: filter or type-to-search. [XAG 112, 114] {menu}
- Errors state problem and fix, sit apart from the screen (dim behind), mark the faulty field. [XAG 115] {menu}
- Named save slots for custom setups; confirm before overwriting. [APX Leave It There] {menu}
- One key resumes play from any menu depth. [APX Personal Interface] {menu}
- Separate volume for effects, music, voice/UI; windowed mode on PC. [GAG B: separate volume; GAG I: windowed; APX Clear Channels] {menu}
- Difficulty: ≥4 presets, descriptive and never mocking names, changeable any time without lost progress, plus per-mechanic sliders. [XAG 108] {menu}
- Single-player play, replays and cutscenes (kill-cam included) pausable any time. [XAG 108] {aim}
- (default, not from source) On a binding clash, name both actions and offer swap, clear or cancel.

## Installed skills: ui-ux-rules, impeccable, design-critique, ux-copy, MengTo game skills, awesome-gamedev-agent-skills [ag]

- Resolve cancel once, in priority order:
  1. close a dialog;
  2. cancel a drag;
  3. cancel a rebind capture;
  4. step back in a sub-screen;
  5. step back in the menu;
  6. open pause.
  Ignore key repeat and input during blocked transitions. {menu} [build-game-changelog/reference-architecture.md]
- Record the previous screen (a stack if nested) and restore it. On open, focus the close control or the heading; on close, return focus to the trigger. [build-game-changelog/SKILL.md]
- Keep headers, the X (at least 40 px) and Back outside the scrolling list. [build-game-changelog/reference-architecture.md]
- Never stack modals. Treat a modal as a last resort after inline or panel options. Enter by scaling from 0.95 with a fade. Escape closes it and returns focus. [ui-ux-rules/SKILL.md] [impeccable/SKILL.md] [ui-ux-rules/motion.md]
- Settings:
  - A switch applies now; a checkbox applies on save.
  - Group settings by task and put advanced ones behind one click.
  - Mark changed settings with a dot and a per-setting reset.
  - Add search once the list is long.
  {menu} [ui-ux-rules/forms.md] [ui-ux-rules/components.md]
- Sliders (sensitivity, crosshair):
  - the hit area is the whole row, not the 4 px track;
  - fill the track left of the thumb;
  - snap discrete values;
  - show the exact value while dragging;
  - arrow keys step, Home/End jump to the ends.
  {menu} [ui-ux-rules/components.md]
- Choices: radios for up to 5 visible options, a dropdown beyond that, a segmented control for 2-4 exclusive views. Dropdowns open in under 150 ms and get search past 10 items. {menu} [ui-ux-rules/components.md]
- Tabs: the indicator slides rather than jumps; content fades out, pauses 80 ms, fades in, without a height jump. Arrow keys move between tabs. The focus colour differs from the active-tab colour. {menu} [ui-ux-rules/components.md]
- Tooltips: 300-500 ms delay, at most about 300 px wide, flip at screen edges, dismiss on leave or Escape. Show each action's shortcut next to it. [ui-ux-rules/components.md] [ui-ux-rules/navigation.md]
- Loadout: treat equip and swap as transactions (validate, compute the whole next state, commit once or reject). Show slot compatibility, equipped state and failure feedback, and give a keyboard alternative to drag. {menu} [build-game-inventory/SKILL.md]
- Destructive actions: prefer acting at once with an Undo (5-10 s) over "Are you sure?". Put the verb on both buttons. Never place destruction in the primary button's usual spot. {menu} [ui-ux-rules/SKILL.md] [ui-ux-rules/components.md]
- Never leave nothing selected after mouse movement; let the mouse move the selection. [ag/game-ui-ux/SKILL.md]

