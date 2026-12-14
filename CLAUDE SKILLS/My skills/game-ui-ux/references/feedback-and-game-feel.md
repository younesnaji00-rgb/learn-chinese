# Feedback and game feel

Source notes, grouped by source. Every rule is paraphrased (no passages copied) and cited; numbers marked *default, not from source* are reasoned defaults, not findings. SKILL.md holds the merged rules and resolves the conflicts between these notes; read this file for the detail behind a rule. Tags: {aim} matters most for a fast FPS / aim-trainer HUD, {menu} for menus and settings.

## The Gamer's Brain, ch. 10–11: game UX and the usability pillars [GB]
- Effective and ineffective outcomes look different: one effect colour for a hit, another for a blocked hit. TT: hit, headshot and miss each get their own form. [GB p.116] {aim}
- Pair each feedback sound with its visual and sync them: an instant tick on input, then a sound timed to the animation. After repetition, players act on the sound alone. [GB p.122] {aim}
- Sound must tell success from failure without the player looking. [GB p.122] {aim}
- Meet the sound expectations games and films have set: game guns sound punchier than real ones. [GB p.122]
- Duck by importance tier. The top tier is never ducked; a high-tier sound turns the medium tier down a little and the low tier a lot. Defaults: −3 dB and −9 dB (default, not from source). [GB p.123]
- Set cut rules: movement cancels a reload; an urgent event cuts secondary dialogue. TT: a new per-shot message replaces the old one, with no queue of stale messages. [GB p.121] {aim}
- Players separate overlapping sounds worse than overlapping visuals, so don't rely on audio alone to tell simultaneous events apart. [GB p.121]

## The Gamer's Brain, ch. 1–9: perception, memory, attention, motivation, learning [GB]
- One sound, one meaning, never reused. Repeated pairing builds a reflex (conditioning). [GB p.42, p.84] {aim}
- Use distinct sounds for success, failure and threat. Music can signal safe or danger. [GB p.81]
- Trial-and-error learning needs immediate feedback on success and failure. Hit feedback on the same frame, at most 50 ms (default). [GB p.86] {aim}
- Mild pressure focuses attention; overload overwhelms. [GB p.88–89]
- Conditions for flow: a challenge just above skill, a clear goal for each rep, unambiguous feedback on progress, no distractions, a sense of control, and meaning. [GB p.67–68]
- The same gain feels smaller as totals grow, so show long-term progress in percent (default). [GB p.33]

## The Gamer's Brain, ch. 12–17: engage-ability, onboarding, user research [GB]
- Build gym rooms to watch overshoot and undershoot on targets. [GB p.155, p.190] {aim}
- Don't lock out input during long animations (the source's example is a reload that can't be cancelled). [GB p.154] {aim}
- Weber–Fechner: the larger the value, the larger a change must be to be noticed. Use % steps on sensitivity and speed sliders (applied rule). [GB p.154] {menu}
- Use different sounds for hitting a body and hitting a surface. [GB p.159] {aim}
- Camera shake can cause nausea. Keep it short, give it an off switch, and never move the crosshair (applied, see Conflicts). [GB p.155] {aim}
- Give buttons a lift and a soft sound on hover or focus. Default: 2–4 px over 80–120 ms (default, not from source). [GB p.159] {menu}

## FPS HUD sources: Beyond the HUD [BtH], Tilford, Riot clarity, Swink, Stonehouse
- Feel has six levers: input, response, context, polish, metaphor and rules [Swink].
- A mouse expresses near-unbounded states. Never quantise or smooth away small movements [Swink §Input, §Response] (aim application is inference). {aim}
- Polish (impact particles, slight shake, view shifts, squash and stretch) makes contact feel physical, and a little goes a long way [Swink §Polish]. In aim drills, put it on the **target and impact point**, not the camera (default; see Conflicts). {aim}
- Prototype with only essential polish. Tune feel in a sandbox ("gameplay garden") of targets with varied size and spacing before building content. Build drills from a standard unit, such as target size [Swink §Context, §Polish].
- Accurate hit-taken feedback improves the experience: testers' rankings for both matched [BtH p.70]. Show damage from its direction, let it build under sustained fire, then clear it after a short hold [BtH p.44–45, p.123]. Default: hold 1–2 s, then fade over 300 ms (not from source). {aim}
- Use a brief flash for a momentary event (hit, pickup) and a lasting filter for a persistent state [BtH p.113]. Default flash: ≤ 150 ms (not from source). {aim}
- Make sound a primary channel. In 19 games, about 4/5 of UI was visual, 14% audio and 9% haptic, and most sounds only echoed visuals [BtH p.37–39]. Give distinct sounds to state changes, such as an alarm at critical and a rising sweep on recovery [BtH p.123]. {aim}
- Play critical voice or coach cues at constant volume, whatever the facing [BtH p.94–95].
- Hit and kill confirmation defaults (not from source): {aim}
  - the hit marker appears on the confirm frame and lasts 100–200 ms
  - the kill confirm has a different shape and sound and lasts 300–500 ms
  - a headshot has its own sound

## Accessibility and onboarding: XAG, GAG, AbleGamers APX, Hodent articles [HF]/[HO]
- Hit, miss and kill each get a distinct visual and a distinct sound; one meaning per sound, since consistent pairing teaches by conditioning. [XAG 103; GAG I: distinct sounds; HO "Implicit learning"] {aim}
- Hit flashes and damage vignettes obey core rule 15; desaturate reds. [XAG 118] {aim}
- Test icons with players: Fortnite's trap icon read as ammo or trees until redrawn. [HF §Perception]
- Remove false affordances (a tool that looks right for a job it does badly, e.g. Fortnite's axe). [HO "Affordances"]

## Installed skills: ui-ux-rules, impeccable, design-critique, ux-copy, MengTo game skills, awesome-gamedev-agent-skills [ag]

- Make every input visibly confirm within 100 ms; silence reads as a failed input. {aim} [ui-ux-rules/motion.md] [impeccable/motion-design.md]
- Fire one feedback bundle per event from a single `feedback(tier, position)` call. Start with 2-3 channels (sound, particle, flash) and add more only until the event reads. [ag/game-feel/SKILL.md]
- Hit flash: tint 1-3 frames, then tween back. Number pops rise, fade and ease out, with a random sideways drift so stacked hits fan out. {aim} [ag/game-feel/feedback-recipes.md]
- Shake only the camera offset or a visual pivot, never the body or aim. Use squared trauma with smooth noise, not a fresh random offset each frame. Trauma decays 1.0-1.5 per second. [ag/game-feel/SKILL.md] [ag/game-feel/feedback-recipes.md]
- Make feedback land on the contact frame, never on the click. Kill-cam and replay hit markers belong at the impact moment. {aim} [combat-skill-polish/rubric-readability.md]
- Run UI tweens and shake decay on real time during hit-stop. Kill the previous tween on the same property before retriggering. Every effect must end exactly at its rest value. [ag/game-feel/SKILL.md]
- Buffer input through freezes; never let feedback block input. [ag/game-feel/SKILL.md]
- Audio cue map: distinct cues for input accepted, windup, contact, block, miss, damage, interrupt, pickup, warning, death and objective done. Cap simultaneous voices, and change music by state with controlled transitions, not restarts. {aim} [build-game-audio-feedback/SKILL.md]
- Toggles: animate rail, knob and label together in about 250 ms ease-out. A copy-style confirmation icon holds about 2 s, then fades. {menu} [ui-ux-rules/components.md] [ui-ux-rules/feedback-states.md]

