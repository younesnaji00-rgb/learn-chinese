# Core rules, as each source's reader ranked them

The top rules from each source before merging. SKILL.md holds the merged set.

## The Gamer's Brain, ch. 10–11: game UX and the usability pillars [GB]
1. Never remove the HUD for "immersion". Make it context-sensitive: show each item when it is needed, hide it otherwise. Removing it pushes players into menus and onto memory. [GB p.110–111] {aim}
2. Put glance-critical status (health, warnings, per-shot verdicts) near the reticle. Players fixate the centre, and corner HUD sits in peripheral vision. Default: within ~160 px of the crosshair at 1080p (default, not from source). [GB p.110–111] {aim}
3. If a number also appears on a moving model (ammo on the gun), keep a fixed HUD copy as well. [GB p.111] {aim}
4. Every player action gets immediate, fitting feedback. List the signs and feedback of each feature, reticle included, when the feature is designed, not after art. Default: acknowledge input in ≤100 ms; show a loading/progress state for anything over 1 s (default, not from source). [GB p.112, p.116–117] {aim}{menu}
5. When an input is refused, say why. A key that does nothing gets a subtle short sound. A meaningful refusal (on cooldown, out of ammo) gets a salient flash plus a short text under the reticle. Never use sound alone. [GB p.114, p.116] {aim}
6. Make the cause of every failure visible. Players who can't see what they did wrong blame the game, not themselves, and quit. [GB p.129–130] {aim}
7. Keep red for critical signals only: being hurt, low health, immediate threat. When the HUD is already red, a red alert stops standing out ("red overload"). Orange can mark enemies. [GB p.120–121] {aim}
8. Rank every effect, sound and message that can fire at once. "You are being hurt" ranks top. Decide in advance which lower-ranked ones get cut or turned down. [GB p.121, p.123] {aim}
9. Type: use sans serif; use at most 3 fonts and at most 3 text colours; keep all caps to short headings; put text on a contrasting backing panel, never raw over the 3D scene. Defaults: body text ≥18 px, HUD numbers ≥24 px at 1080p, contrast ≥4.5:1, panel opacity ≥60% (defaults, not from source). [GB p.118] {menu}{aim}
10. On decision screens: use bullets, not sentences; put options side by side so they compare in one look; use bars to show what each option is good or bad at. [GB p.118] {menu}
11. Similar functions need similar forms, and different functions need visibly different forms. Two digit readouts that mean different things (a clock and a countdown) must not look alike. [GB p.125–126]
12. Keep keys and menu navigation identical on every screen. Default bindings follow genre standards. [GB p.114, p.126–127] {menu}
13. Frequent actions take few inputs: hold instead of mash. Keep "select" and "confirm" close together (Fitts's law). [GB p.99, p.127] {menu}
14. Put space between opposite buttons (confirm/cancel). Keep costly buttons out of easy reach. Anything that destroys or deletes needs a confirmation or an undo. Default: ≥24 px gap (default, not from source). [GB p.130] {menu}
15. Choose defaults with care, because most players never open settings. Point out customisation at first launch. [GB p.132] {menu}
16. Keep the default UI to the few widgets most players use (80/20). Let power users switch on the rest. [GB p.132–133] {menu}
17. Never use colour alone: pair it with a shape, icon or text. About 8% of men have some colour blindness. [GB p.132–133]
18. Keep each choice short: decision time grows with the log of the number of options (Hick–Hyman). Default: ≤7 items per menu level (default, not from source). [GB p.99] {menu}
19. Test key icons. If players misread an icon's function, swap the metaphor. A misleading icon is worse than an unfamiliar one. [GB p.124–125]
20. Fix issues in order of severity × importance of the affected feature. A mild issue in a core feature outranks a worse one in an optional advanced feature. [GB p.104]


## The Gamer's Brain, ch. 1–9: perception, memory, attention, motivation, learning [GB]

1. **Ask the player to hold at most 3 items at once.** This applies to a briefing, an instruction card or a coach finding. Working memory holds 3–4 items, and stress lowers that. During a rep, assume 1 (default). [GB p.39, p.93] {aim}{menu}
2. **No sentence to read during a rep.** In one study, a spatial task done alongside a language task cut language processing by more than 50%. [GB p.53] {aim}
3. **Away from the crosshair, vision is blurry.** Reading an edge element needs an eye movement. Edge HUD must be readable by its shape, colour or bar fill alone. [GB p.23–24] {aim}
   - Default (Anstis slope of about 0.046° per degree, cited but not printed in GB): at 1080p, 24-inch, 60 cm (about 38 px/°), the smallest readable letter is about 24 px at bottom-centre (about 14°) and about 47 px in the corners (about 27°). Double these for glance reading.
4. **About half of focused people miss an unexpected event** (the gorilla study). Showing a cue does not mean it reached the player. Anything that must be acted on stays up until acted on, or needs a deliberate keypress; never a pop-up that fades on a timer. [GB p.55, p.57] {aim}
5. **Every important event uses 2 or more senses** (picture and sound). [GB p.57, p.93] {aim}
6. **No tips or new information while the player is busy.** Show them between reps. [GB p.57] {aim}
7. **Teach by doing.** Each instruction card ends with the player doing the action; "Press OK" is shallow. Deep processing raised later recognition from 15% to 81%. [GB p.40, p.88] {menu}
8. **Plan for forgetting.** In the worst case, about 40% is gone after 20 minutes and about 70% after a day. Show bindings and what each graph means in context. [GB p.42, p.48–50] {menu}
9. **Spread teaching out.** One new feature at a time, a reminder soon after first use, then longer and longer gaps. Never front-load all tutorials. [GB p.46–48]
10. **Flag every change.** Unannounced changes to a HUD, tab, setting or coach finding go unnoticed (change blindness). Use a short highlight plus a sound. [GB p.36–37] {menu}
11. **End every set with feedback on progress.** Rewards given just for finishing do the most damage to playing for its own sake. [GB p.66–67]
12. **Compare players with their own past, not with others.** After a bad set, show a metric that improved and the next attempt, not a big red failure banner. [GB p.81–82]
13. **Make every loss explainable.** A loss the player cannot explain feels unfair, even when it was fair. The death timeline and kill-cam must show the cause. [GB p.81] {aim}
14. **Give negative feedback, but never punish a learner.** Offer an instant retry. Punishment and stress hurt how well motor learning is retained. [GB p.85, p.89] {aim}
15. **Remove usability friction.** Players blame a low frame rate, long loads or pop-ups on the core experience. [GB p.78, p.81] {aim}
16. **Group by spacing and by shared looks, not by lines or arrows.** Same colour or shape means same kind of thing. [GB p.28–31] {menu}
17. **Never let a colour contradict its label** (the Stroop effect), for example an improvement shown in red. [GB p.53–54]
18. **Test icons on players who have never seen the tool:** "what does this show, what does it do?" Redraw any icon with a second reading: one radar icon was seen as a pizza slice. [GB p.26–27] {menu}
19. **Never put "…" on a screen waiting for input.** It reads as loading. Name the input. [GB p.24–25] {menu}
20. **No flash away from where the next target will spawn.** Drawing the eye elsewhere slows the reaction, and a cue near the spawn speeds it (priming). Either one corrupts a reaction-time measurement. [GB p.41] {aim}
21. **Sensitivity.** Felt size grows with the logarithm of real size (Weber–Fechner), so offer sensitivity steps in percent rather than fixed amounts (default). Test with pop-up targets at varied distances: steady overshoot means too sensitive, stopping short means too slow. [GB p.32–33] {aim}
22. **Word questionnaires neutrally.** In one study, asking about a "smash" rather than a "hit" raised speed estimates from 8 to 10.46 mph and doubled false memories. Prefer measured behaviour over what players recall. [GB p.44]


## The Gamer's Brain, ch. 12–17: engage-ability, onboarding, user research [GB]
1. Show goals at three horizons, each with visible progress: the rep or drill (short), the set or session (mid), the skill milestone (long). A goal that exists but isn't shown doesn't motivate. [GB p.138–140] {menu}
2. Call out goals that are nearly done ("2 reps to your best"). They are what pull a player into one more set. [GB p.141]
3. After a failure, say why it happened and what to do next. A replay that only relives the death without showing its cause does harm. Make it informative and skippable with one key. [GB p.145–146] {aim}
4. Compare results with the player's own average or best, across several metrics, and lead with what improved. [GB p.145]
5. Make praise specific: name the feat and its value. A generic "nice" says less than "double kill". [GB p.151] {aim}
6. Make the response to every input immediate, predictable and noticeable. The source's only number is a 900 ms stand-to-run that felt sluggish. Default: hit feedback on the same frame, UI response ≤100 ms (default, not from source). [GB p.154–155] {aim}
7. Teach by doing, in context, with a reason: create a situation that needs the skill, then let the player try it at once. [GB p.167–168]
8. Show a hint only when the player hasn't done the action after "a few seconds". No number is given; default 5 s (default, not from source). [GB p.168, p.183]
9. Put no more than 3 simple points on any text screen (instruction card, loading tip), and start with the *why*. [GB p.183]
10. Don't punish while the player is learning. Show clearly that the attempt failed, but add no harsh cost (no reset, no lost progress). [GB p.169]
11. Never teach two hard things back to back. Spread learning out (distributed beats massed). [GB p.169, p.181]
12. Shape challenge like a saw tooth: alternate hard stretches with easy "I'm strong" stretches, and let players beat what used to beat them. Open a returning session with 1–2 min of familiar content. [GB p.164, p.167]
13. Let players choose their challenge. Set the default lower than the developer finds comfortable (curse of knowledge). [GB p.163–164]
14. Never let difficulty snowball on mistakes. A splatter or darkening overlay on a hurt player takes away vision exactly when they need it. [GB p.165] {aim}
15. Give every setting a perceivable effect. Options with invisible or probabilistic effects don't feel like real choices. [GB p.143] {menu}
16. Never take a reward away once given, and never penalise a broken streak. [GB p.150]
17. Scale rewards with the difficulty or length of the effort. A token reward for a big effort reads as a punishment. [GB p.151]
18. Remove flow breakers: freezing play to show out-of-context text, forced camera moves, long unskippable sequences, losing hard-won things, unexplained failure. [GB p.169]
19. Test understanding with objective questions, never "was it clear?". [GB p.169, p.195]
20. Write the hypothesis before adding a metric, and fire an end event on every exit path. [GB p.201, p.205]


## FPS HUD sources: Beyond the HUD [BtH], Tilford, Riot clarity, Swink, Stonehouse
1. Treat anything more than 2° from the crosshair as peripheral: fine detail, shape and hue are mostly lost there [Tilford §peripheral vision]. On a 24" 1080p screen at ~60 cm, 2° ≈ 75 px radius (derived, not from source). {aim}
2. Never put character strings in the periphery. "89%" or "125/200" crowds itself. Only one large, isolated glyph is readable there [Tilford §text]. Drop units, % and slashes from glance values. {aim}
3. Encode peripheral state in **brightness** and fill length, not hue or fine shape [Tilford §big stark]. {aim}
4. Space peripheral elements apart and give neighbours **different shapes**. Crowding rises with closeness, eccentricity and similarity [Tilford §clutter]. Default: gap ≥ the element's height; never two same-shaped bars side by side (not from source). {aim}
5. Signal a change with a brief motion or flicker: the periphery detects it and it draws covert attention [Tilford §motion]. Keep the rest of the HUD still, because the only moving thing gets looked at [BtH p.87]. Default: pulse ≤ 3 Hz (photosensitivity guideline, not from source). {aim}
6. Calibrate alert strength. Too faint and players miss it; too strong and even experts look away from the crosshair [Tilford §motion]. Reserve the strongest cue for one state. {aim}
7. The more competitive the mode, the more it needs unambiguous, fast overlay information; fiction and diegesis matter little [BtH p.64–65, p.82–83]. Solo play against a score or a best counts as competitive [BtH p.83]. {aim}
8. Put detail in non-diegetic overlays. Keep full-screen effects (meta-perception) for coarse bodily state only [BtH p.79–80]. {aim}
9. Damage and low-health effects must never cost control: no blur, no full-screen fade, no centre darkening. Testers liked edge build-up and disliked loss of control [BtH p.70]. Default: keep vignettes in the outer 15% of the screen (not from source). {aim}
10. Show an element permanently only if it is needed every moment. Otherwise pop it in when relevant, as early shooters did with health shown only under fire [BtH p.12–13, p.112]. {aim}
11. Feedback must return as fast as the player thinks, so they can correct [Swink §Response]. The source gives no number. Default: hit cue on the confirm frame; input-to-photon < 50 ms (not from source). {aim}
12. Targets must stand out from the environment at every distance. Brighten distant ones and enlarge their outline, clamped so nothing goes fully black or blown out [Riot §Characters, §Ambient]. {aim}
13. Gameplay-relevant visuals must be identical at every quality preset; presets may change cosmetics only [Riot §Competitive integrity, §VFX]. {aim}
14. At 144 FPS the whole frame gets 6.9 ms [Riot §Balance]. Default HUD budget: ≤ 0.5 ms (not from source). {aim}
15. Give every HUD element one shared style. Testers faulted HUDs where each element had its own [BtH p.118]. {menu}{aim}
16. Never force hints on experienced players. Give information on demand, in rising detail [BtH p.63, p.88–90].


## Accessibility and onboarding: XAG, GAG, AbleGamers APX, Hodent articles [HF]/[HO]
1. PC text at 1080p: body height ≥18 px (≥36 px at 4K). Body height = tallest ascender to lowest descender measured on a screenshot ("hg"), not engine font size. Outline pixels count only if >2:1 against the background. [XAG 101 §Text size, §Measuring] {aim}{menu} — (default, not from source) a typical sans in Godot needs font_size ≈20 for 18 px; measure each font.
2. Text scaling up to 200% of minimum (18→36 px) without losing content; headers stay larger than body; one scroll axis only; icons/glyphs scale with text. [XAG 101 §Text scaling, §Icons; XAG 112] {menu}
3. Letters inside key-cap/button glyphs are ≥18 px too; enlarge the line so the glyph fits. [XAG 101 §Icons] {menu}
4. Contrast: ≥4.5:1 normal text and small important visuals; ≥3:1 large text (≥36 px body height at 1080p PC) and large visual elements; ≥3:1 disabled/locked text; ≥4.5:1 input/placeholder text; ≥7:1 everything in high-contrast mode. [XAG 102 §Implementation] {aim}{menu}
5. Over a 3D scene or gradient, measure against the least-contrasting patch behind the text. [XAG 102] {aim}
6. Colour never carries meaning alone: add shape, icon, pattern, text or position. Greyed-out also gets a lock icon or "not available" label. [XAG 103; GAG B: colour alone] {aim}{menu}
7. Where colour matters (enemy highlight, crosshair, hit/miss) offer presets for the three common deficiencies plus free colour choice, previewed on dark, mid and bright scenes. [XAG 102, 103; GAG I: crosshair] {aim}
8. Every critical sound gets a visual twin; every critical visual gets a sound. [XAG 103] {aim}
9. Remap every control in-game, Esc included; remap actions, not just keys; all prompts and tutorials show the current binding. [XAG 107] {menu}
10. Offer a toggle for every hold. Never require holds of 2–3 s or more, simultaneous presses or mashing; no hold-to-confirm on destructive actions. [XAG 107, 115; GAG I: holds] {aim}{menu}
11. Sensitivity adjustable at least ±50% of default, X and Y separately (a floor; an aim trainer needs far more). [XAG 107, 117] {aim}
12. Keyboard alone, with single non-simultaneous presses, covers launch, settings, play and quit; sliders step without holding a key. [XAG 107, 112] {menu}
13. Menu buttons act on mouse-up; sliding off before release cancels (firing a gun is exempt). [XAG 107] {menu}
14. No time limit on reading UI. Self-hiding text (tips, notifications, coach lines) gets a duration setting up to ≥10× default, or "off" = stays until dismissed by input. Unavoidable timeouts warn and give ≥20 s to extend with one press, ≥10 extensions. Core gameplay timers (drill clock) are exempt. [XAG 116; GAG B: own pace]
15. Flash limits: ≤3 flashes/s when a flash covers ≥20% of screen (flash = ≥10% luminance swing); saturated red (R/(R+G+B) ≥0.8) fails at lower intensity; stripes >10% contrast over ≥20% of screen fail. [XAG 118] {aim}
16. Camera shake, head bob, weapon sway, motion blur: off switch or 0–100% slider; FOV adjustable; animated menu backgrounds can be turned off. [XAG 117] {aim}
17. Destructive actions (reset binds, delete preset, discard changes) get review plus confirm or undo; leaving with unapplied changes prompts; "reset to defaults" always exists. [XAG 115; APX Leave It There] {menu}
18. Linear menus wrap last↔first; grids don't. Every submenu has a constant route back to main; button prompts sit in the same spot on every screen. [XAG 112] {menu}
19. Settings persist across sessions; play is reachable without descending several menu levels. [GAG B: settings saved, start without menus] {menu}
20. While learning: ≤3 new items handled at once (working memory ≈5±2). [HO "Cognitive load"]
21. Loading screens and briefings: ≤3 points; why before how. [HO "Loading screens", "Teach the why"]
22. Teach a skill when the player can use it, by doing; don't punish failure during first run. [HO "Active tutorials", "Punishment"; GAG B: interactive tutorials]
23. Move memory work onto the UI: show the key for each action, pin goals and requirements. [HF §Memory; HO "Depth of processing"] {aim}
24. Live preview of what each setting changes, ideally in a game scene. [XAG 114] {menu}
25. Menu and instruction text at lower-secondary reading level (7–9 years of school); glossary for jargon. [XAG 114] {menu}


## Installed skills: ui-ux-rules, impeccable, design-critique, ux-copy, MengTo game skills, awesome-gamedev-agent-skills [ag]

1. Keep any text read during play at 18 px or more at 1080p on PC, and let a UI-scale setting reach 200% without clipping or losing meaning. {aim}{menu} [ag/game-ui-ux/SKILL.md]
2. Text contrast at least 4.5:1, large text, icons, input borders and focus rings at least 3:1. Measure it; don't eyeball it. Over the 3D scene, measure at the brightest spot the text can sit on. {aim} [ui-ux-rules/accessibility-copy.md] [ag/game-ui-ux/layout-and-flow.md]
3. Never carry meaning by colour alone: pair it with an icon, shape, label or position. Colour cue alone fails roughly 6-12% of players. {aim} [ui-ux-rules/components.md] [ui-ux-rules/forms.md]
4. Use tabular figures for every number that changes or is compared (ammo, timers, ms, %, scores), so digits don't jitter. {aim} [ui-ux-rules/SKILL.md]
5. Motion budget: feedback under 100 ms (under 80 ms reads as instant); small UI changes 150-200 ms; entrances 200-300 ms; exits about 75% of the entrance; attention cues 500-800 ms; stagger 50 ms per item, 500 ms total at most. [ui-ux-rules/motion.md] [impeccable/motion-design.md]
6. Easing: ease-out (quart/quint/expo) to enter, ease-in to leave, ease-in-out for there-and-back toggles; never linear for UI movement. [impeccable/motion-design.md] [ui-ux-rules/SKILL.md]
7. Model menus as a stack: push to open, pop to go back. Only the top screen takes input, and the screen below gets its focus back. {menu} [ag/game-ui-ux/SKILL.md]
8. Route Escape, the X, the Back button and pad cancel through one back function. Never close to a hard-coded home screen. {menu} [build-game-changelog/SKILL.md]
9. Focus one control on every screen open and again when an overlay closes. Make the focus style distinct from hover, and trap focus inside modals. {menu} [ag/game-ui-ux/SKILL.md]
10. Drive the HUD from events, not per-frame polling. Push the initial value once on connect, because signals don't replay. {aim} [ag/game-ui-ux/SKILL.md]
11. Keep to 4 or fewer options per decision point (5-7 is strained, 8+ overloaded), at most 5 top-level nav items, and 1 primary plus 1-2 secondary actions. {menu} [impeccable/cognitive-load.md]
12. One accent colour, used only where the player acts or must look. Keep red for danger and real problems; colour only the value that is off. [ui-ux-rules/SKILL.md] [ui-ux-rules/dashboards-data.md]
13. Spacing on a 4 px grid (4, 8, 12, 16, 24, 32, 48, 64). The gap between groups must be clearly larger than the gap inside a group. [ui-ux-rules/SKILL.md]
14. Type scale: hand-picked whole pixels near a 1.2-1.25 ratio, 4-5 sizes per screen, 2-3 weights (400/600, maybe 700), three text tones. [ui-ux-rules/SKILL.md]
15. Size juice to the event, in tiers. Small: footstep or hover, no hit-stop. Medium: normal hit, 40-60 ms hit-stop. Large: crit or death, 100-150 ms. Never freeze longer than about 150 ms. {aim} [ag/game-feel/SKILL.md]
16. Keep large bright flashes to 3 or fewer per second, and ship reduce-flash, reduce-shake (0-100%) and reduce-camera-motion settings. {aim} [ag/game-feel/SKILL.md] [ag/game-feel/feedback-recipes.md]
17. Rebind by physical key position, detect conflicts (offer swap or cancel), save, offer reset to defaults, and keep one route back to the menu that can't be unbound. {menu} [ag/input-systems/SKILL.md]
18. Label buttons with verb + object ("Start drill", "Reset bindings"), never OK/Submit/Yes/No. {menu} [impeccable/ux-writing.md] [ux-copy/SKILL.md]
19. Results: one primary number big and a few small ones (4 or fewer per row). Name the period or baseline of every delta, show the goal beside the value, and put units on the value. [ui-ux-rules/dashboards-data.md]
20. Charts: bars start at zero; highlight one series and grey the rest; label lines directly instead of a legend; switch to a table past 5 series; annotate spikes. [ui-ux-rules/dashboards-data.md]
21. Every meaningful sound cue gets a visual equivalent, and critical cues have mix priority over routine ones. {aim} [build-game-audio-feedback/SKILL.md]


