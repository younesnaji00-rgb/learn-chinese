# Conflicts noticed, by source (resolved in SKILL.md)

## The Gamer's Brain, ch. 10–11: game UX and the usability pillars [GB]
- **Red for enemies.** Hodent keeps red for damage and threat and suggests orange for enemies [GB p.121]. Tactical shooters commonly highlight enemies in red, with alternative colours for colour-blind players. TT: if targets are red, keep red out of the HUD chrome.
- **Confirm vs undo.** Hodent: destructive actions usually need confirmation, or a recovery path [GB p.130]. Current web practice prefers undo, because frequent confirmations get clicked through. Resolve: undo for cheap or frequent actions, confirm only for irreversible ones.
- **Options vs simplicity.** Customisation (flexibility) pulls against Hick's law and minimalism. She resolves it with 80/20: simple defaults, advanced options opt-in. [GB p.99, p.113, p.132–133]
- **Low workload vs learning.** Low workload aids flow, but deep processing aids retention. Keep the effort on the trained skill only. [GB p.129]


## The Gamer's Brain, ch. 1–9: perception, memory, attention, motivation, learning [GB]
- **Working-memory span.** GB gives 3–4 items [p.39] but about 3 items for "a few minutes" in the summary [p.93], and short-term memory under a minute [p.37]. Design to 3.
- **Blinking.** GB advises blinking plus a sound for changes [p.37] but says motion stands out less while the camera moves [p.57]. In an FPS, mid-rep, use sound plus a flag shown at the next calm moment.
- **Fading messages.** GB says never auto-fade important pop-ups [p.57], but fading toasts are web and game practice, and Tactics Trainer's per-shot messages fade. Fading is acceptable only if the information is also logged, for example in the results card.
- **Audio.** "Always visual and audio" [p.57] conflicts with players who practise muted. Keep the visual persistent and the audio optional.
- **Random rewards.** GB recommends variable-ratio rewards for actions not tied to goals [p.94] but likens them to gambling [p.63]. A practice tool should use informational feedback instead [p.66].
- **Tips during play.** Dynamic tips [p.48] versus no tips while busy [p.57]. Resolve by showing them between reps.
- **XP curve.** "Logarithmic increase of XP" [p.33] is ambiguous; under the Weber–Fechner law, equal felt steps need geometric growth.
- **Death.** "Don't punish learners" [p.85] versus the shooter convention of death as feedback. Keep the death information, drop the delay.


## The Gamer's Brain, ch. 12–17: engage-ability, onboarding, user research [GB]
- **Customisation:** "more options is better" [GB p.142] vs minimum workload [GB p.221], guided autonomy [GB p.143] and the simplicity essay [GB p.217]. Web practice: defaults plus progressive disclosure. Resolve with sane defaults and deep options less prominent [GB p.177].
- **Tutorials vs experts:** experts ask to skip, but tests show they miss things [GB p.168]. Allow skipping cards, but keep just-in-time hints.
- **Shake:** "shake the UI instead" [GB p.155] vs the shooter norm of a stable HUD and crosshair. In an aim tool, shake neither.
- **Novelty vs consistency:** surprise helps attention [GB p.161], but consistency is a usability pillar [GB p.221]. Put novelty in drill content, never in input or HUD.
- **Success rate:** 25–75% comes from casino retention data [GB p.171]. The learning-science "85% rule" (Wilson et al. 2019, not from source) points higher. For drills, aim for the upper part of the range.
- **Difficulty:** Hodent favours player-chosen difficulty [GB p.163–164], while aim trainers often adapt it automatically.
- **Gamification:** Hodent criticises points, badges and streaks [GB p.150, p.225], yet aim-trainer UIs use them widely.


## FPS HUD sources: Beyond the HUD [BtH], Tilford, Riot clarity, Swink, Stonehouse
- **Bars vs exact numbers.** Tilford prefers bars to multi-digit values in the periphery; a competitive interviewee wanted exact health [BtH p.117]. Resolve with a brightness bar for the glance and the number beside it for a direct look.
- **Hue coding.** Riot and BtH code identity by colour; Tilford says hue fails in the periphery. Use hue for identity when looked at, brightness or motion for peripheral alerts.
- **Minimal HUD vs more information.** Some designers and testers want no HUD [BtH p.15, p.119]; competitive testers want more [BtH p.116–117]. Resolve with toggles.
- **Edge placement.** A designer view cited in BtH says edge HUDs pull the gaze off the focal point [BtH p.15]. Tilford designs those elements to be read peripherally instead.
- **Polish vs precision.** Swink recommends shake and view shifts; a moving camera hurts aim, and testers disliked effects that cost control [BtH p.70]. Shake targets and impacts, not the camera.
- **Explicit vs subtle guidance.** Web practice maximises explicitness; BtH found explicit aids lost on experience [BtH p.68]. Coach findings on request.


## Accessibility and onboarding: XAG, GAG, AbleGamers APX, Hodent articles [HF]/[HO]
- Text size: XAG gives 18 px at 1080p for PC (26 px console); GAG gives 28 px, from 10-foot TV guidance. For a desk PC, follow XAG.
- Alignment: XAG wants left-aligned text blocks; games often centre modal and card text. Centre only 1–2-line titles.
- Menu wrap: XAG wants linear menus to loop; web practice usually doesn't. XAG suggests a toggle.
- Esc: XAG 107 makes Esc remappable; XAG 112's example uses Esc to leave key capture. (default, not from source) keep Esc as capture-cancel, add an explicit "bind Esc" button.
- Timers vs clutter: GAG says dismiss on input; per-shot HUD feedback must fade. XAG 116 exempts core gameplay feedback; keep a readable log anyway.
- Colour filters: XAG examples show deficiency presets; GAG calls whole-screen filters blunt. Use per-element presets.
- Easy onboarding vs skilled players: hardcore players complain about easy starts but stay (Hodent). Keep the first drill low-stakes and skippable.


## Installed skills: ui-ux-rules, impeccable, design-critique, ux-copy, MengTo game skills, awesome-gamedev-agent-skills [ag]

- **Overshoot.** impeccable bans bounce and elastic, and ui-ux-rules allows no bounce in product UI. ag/game-feel recommends a `Back` overshoot for pops. Suggest: no overshoot on menus or HUD chrome; on hit or reward pops, a `Back` overshoot of about 10% within about 180 ms is fine.
- **Durations.** impeccable gives 300-500 ms for modals and drawers and 500-800 ms for entrances. ui-ux-rules gives 200-300 ms, and under 150 ms in dense tools. For a fast-iteration trainer, use the shorter ui-ux-rules values.
- **Text floor.** Web scales go down to 12-14 px; XAG 101 (via ag) sets 18 px at 1080p on PC. Use 18 px for anything read during play.
- **Red.** ui-ux-rules keeps red for destruction and problems. Shooter convention also uses red for enemy, damage and low health. Pick one meaning per screen and add shape cues.
- **Confirm vs undo.** Nielsen #5 (impeccable) lists confirmation before destructive actions as error prevention. ui-ux-rules and ux-writing prefer undo; keep confirmation for irreversible actions only.
- **Modals.** impeccable treats a modal as a last resort, and build-game-changelog wants a real menu route. The drill briefing could be a stack screen rather than an overlay.
- **Tooltip delay.** 300 ms (ui-ux-rules tooltip post) vs 500 ms (shortcut post); Godot's default is 0.5 s.
- **Toast position.** Web says toasts go bottom-right and never centred. Shot feedback near the crosshair breaks that on purpose; keep only menu notifications in the corner.


