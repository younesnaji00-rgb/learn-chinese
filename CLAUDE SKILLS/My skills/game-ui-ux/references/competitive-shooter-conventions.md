# Competitive-shooter conventions (genre only)

Source notes, grouped by source. Every rule is paraphrased (no passages copied) and cited; numbers marked *default, not from source* are reasoned defaults, not findings. SKILL.md holds the merged rules and resolves the conflicts between these notes; read this file for the detail behind a rule. Tags: {aim} matters most for a fast FPS / aim-trainer HUD, {menu} for menus and settings.

## The Gamer's Brain, ch. 10–11: game UX and the usability pillars [GB]
- Default bindings follow the genre's shared layout for aim, fire, sprint, jump, crouch and reload. Break a convention only for a core design reason, and expect a learning cost. [GB p.126–127]
- Make controls customisable, with industry-standard defaults. [GB p.114]
- Keep a fixed ammo count on the HUD, even when the weapon model shows ammo too. [GB p.111] {aim}
- Show the direction of incoming damage around the reticle. Never let a same-coloured screen-edge damage effect drown it out. [GB p.120] {aim}
- Make roles readable from silhouette alone. [GB p.124]

## The Gamer's Brain, ch. 1–9: perception, memory, attention, motivation, learning [GB]
- Players bring mental models from other shooters, and perception follows expectation. Reuse genre symbols, keys and layouts. [GB p.16, p.22, p.25]
- A highlight moment for each match, and leagues instead of one global ranking, let most players feel good at something. [GB p.81–82]

## The Gamer's Brain, ch. 12–17: engage-ability, onboarding, user research [GB]
- Use natural mappings: fire sits on the "trigger" input. [GB p.154] {aim}
- Let a death cam be skipped, and make it explain the cause. [GB p.146] {aim}
- On end-of-round screens, call out personal bests against the player's career average across varied stats. Reward objective and support play, not only kills. [GB p.145]

## FPS HUD sources: Beyond the HUD [BtH], Tilford, Riot clarity, Swink, Stonehouse
- Players accept overlay HUDs and screen-edge damage as genre convention. No tester said non-diegetic UI broke the experience [BtH p.69–70, p.73].
- Competitive players strip cosmetics to see the play space [BtH p.77]. Offer a "clean" visual mode that keeps all gameplay information.
- Diegetic UI work rarely pays off in competitive multiplayer [BtH p.85–86].
- Hostile and friendly get distinct outline colours, and alarm colours mark hostile state [Riot §Characters; BtH p.46, p.51]. Use your own palette.
- Cast shadows only on the first-person hands and gun, so lighting never decides visibility [Riot §Competitive integrity].

## Accessibility and onboarding: XAG, GAG, AbleGamers APX, Hodent articles [HF]/[HO]
- Expected: crosshair editor, per-element enemy colour, FOV slider explaining wide = more view but fishbowl, separate X/Y sensitivity, hold or toggle per action, damage direction both shown and heard, a practice range to test remaps. [GAG I: crosshair; XAG 103, 107, 117; APX Training Ground] {aim}

## Installed skills: ui-ux-rules, impeccable, design-critique, ux-copy, MengTo game skills, awesome-gamedev-agent-skills [ag]

Sources are thin here (generic game UI, not shooter-specific).
- Keep the crosshair and view free of juice. Shake moves aim, so use no camera shake on the player's own shots. {aim} [ag/game-feel/SKILL.md] (default, not from source)
- Bind WASD by physical position so AZERTY and QWERTZ layouts work, and show each player's own key label. [ag/input-systems/SKILL.md]
- Process discrete presses on the frame they arrive, and add no input smoothing. {aim} [ag/input-systems/buffering-and-accessibility.md]

