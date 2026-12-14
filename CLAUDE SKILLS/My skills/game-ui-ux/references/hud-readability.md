# HUD readability: reading at a glance during play

Source notes, grouped by source. Every rule is paraphrased (no passages copied) and cited; numbers marked *default, not from source* are reasoned defaults, not findings. SKILL.md holds the merged rules and resolves the conflicts between these notes; read this file for the detail behind a rule. Tags: {aim} matters most for a fast FPS / aim-trainer HUD, {menu} for menus and settings.

## The Gamer's Brain, ch. 10–11: game UX and the usability pillars [GB]
- Status signs must be easy to perceive but must not pull attention from the action, so they belong on the HUD edges. An alert that needs action now must be salient, standing out from the scene. [GB p.115–116] {aim}
- Escalate a status sign into an alert when its state turns urgent, e.g. low health turns red and flashes. [GB p.116] {aim}
- Diegetic UI is harder to get right. Use it only if it reads as clearly as the HUD version, and give it brightness contrast against the scene. [GB p.110]
- Group by spacing (Gestalt proximity): related items sit closer to each other than to their neighbours. [GB p.119]
- No icon should read two ways (multistability). [GB p.119]
- Targets must contrast with the environment. Decoys in the target's colour or shape create false alarms, so use them only on purpose. TT: keep target colours out of the map and the HUD chrome. [GB p.119–120] {aim}
- Don't colour your own HUD in the colour players have learned to shoot at. It slows detection by milliseconds, a Stroop-like clash, and that matters to competitive players. [GB p.120–121] {aim}
- Cut everything not needed now; every extra item is noise the player has to filter out. [GB p.113]

## The Gamer's Brain, ch. 1–9: perception, memory, attention, motivation, learning [GB]
- Each edge item is one number or one bar, never a phrase. [GB p.24] {aim}
- Make items stand out by contrast: colour in a muted scene, motion in a still one, a louder sound. Motion stands out less while the camera turns, so during flicks use colour and sound. [GB p.57] {aim}
- Stress narrows attention to the centre (tunnel vision). Keep critical rep information within about 5° (about 190 px) of the crosshair (default). [GB p.73–74] {aim}
- A heavier load means more missed events. At most 4 HUD widgets update during a rep (default). [GB p.52, p.55] {aim}
- Group numbers into meaningful chunks: 13 loose digits as 3 chunks become easy to hold. Put related stats in labelled blocks. [GB p.38]
- Never let an icon blend into the scene behind it or read two ways (figure/ground). Use a 2 px outline or a 50–60% dark plate (default). [GB p.27]
- In first person, turn a top-down map or replay to the player's facing. Mental rotation time grows with the angle (180° takes about twice as long as 90°). [GB p.32] {aim}

## The Gamer's Brain, ch. 12–17: engage-ability, onboarding, user research [GB]
- Make icon shape signal function: angular shapes read as combat, round ones as health. [GB p.156] {aim}
- Make cues noticeable, distinguishable and legible (sensory affordance). [GB p.179]
- Don't let locked or disabled items look usable (false affordance). [GB p.179] {menu}
- Players tune out repeated stimuli (habituation), and too much novelty at once overwhelms them. Show per-shot messages only when they carry new information (applied rule). [GB p.160] {aim}

## FPS HUD sources: Beyond the HUD [BtH], Tilford, Riot clarity, Swink, Stonehouse
- Classify each piece of information first:
  - game-state feedback: internal (health, stance), external (objectives, others) or system (loading)
  - affordance amplification: what can be acted on [BtH p.36]
- Then pick its vehicle [BtH p.112–115]:
  - **Permanent overlay**: always crucial.
  - **Pop-in overlay**: context-bound.
  - **Dynamic overlay**: pinned to a world point.
  - **Image filter**: internal state.
  - **Object effect**: highlight a target.
  - **Pause screen**: dense information to study. {aim}
- If a number must be read mid-fight without a glance away, put it near the crosshair, big, uncrowded and as short as possible [Tilford §text]. Read totals elsewhere, by direct look. {aim}
- Use bold icons and strong type that contrast with the busy 3D scene [Stonehouse §Spatial]. Default: outline or backing plate behind text over 3D, ≥ 4.5:1 contrast (not from source).
- Make vision blockers hard-edged and opaque, not soft translucent volumes, which can leak targets and blur boundaries [Riot §VFX, §Testing].
- Use the highlight colour for one meaning only. When it also appeared on unrelated geometry, testers read actions that did not exist [BtH p.69]. {aim}
- Look-alike things must behave alike, every time [BtH p.76]. Same-looking targets get the same hitbox and behaviour.
- View coverage has no number in any source. Default: persistent HUD ≤ 6% of screen area, and nothing persistent inside the 2° zone except the crosshair (not from source). {aim}

## Accessibility and onboarding: XAG, GAG, AbleGamers APX, Hodent articles [HF]/[HO]
- Temporary essential info (shot feedback, warnings) goes near the point of focus; persistent elements may sit at edges since players learn them. [GAG I: eye-line] {aim} — (default, not from source) transient feedback ~120–300 px from centre at 1080p, never over the crosshair.
- Attention is a spotlight: in tests a Fortnite player in a fight ignored a "fort under attack" warning. Back essential alerts with sound. [HO "Divided attention"] {aim}
- Text and symbols over the scene: dark inner plus light outer outline reads on any ground; optional backing plate with adjustable opacity. [XAG 101 §Key areas; XAG 102 §General approaches] {aim}
- Each HUD element can be shown, hidden, resized, moved, set always/when relevant/off, and easily restored. [APX Personal Interface; GAG I: resize, rearrange] {aim}
- Keep on the HUD what players would otherwise memorise: weapon, ammo, current goal. [HF §Memory] {aim}
- Crosshair options: shape, size, colour, outline; default may follow art style. [GAG I: crosshair] {aim}
- Live-updating panels need pause/update-rate control and hide. [XAG 117] {aim}
- No text baked into images; logos and pure decoration are exempt from contrast. [XAG 102]

## Installed skills: ui-ux-rules, impeccable, design-critique, ux-copy, MengTo game skills, awesome-gamedev-agent-skills [ag]

- Treat HUD text over the 3D world like text over a photo: add an outline, a soft shadow or a dim scrim so it reads on the brightest possible background. {aim} [ui-ux-rules/accessibility-copy.md] [ui-ux-rules/SKILL.md]
- Make the key element win by quieting its competitors, not by enlarging it. Labels are quieter than values or merged into them ("24 / 30", not "Ammo: 24"). {aim} [ui-ux-rules/SKILL.md]
- Show status as a small dot plus one word; never fill a whole panel with status colour. [ui-ux-rules/dashboards-data.md]
- Keep information that is not a problem in neutral grey; only real problems get alert colour. [ui-ux-rules/dashboards-data.md]
- On dark surfaces:
  - background near-black, never #000;
  - higher elevation = lighter surface, no shadows;
  - text in three solid tones (about 87/60/38% white, written as solid tokens);
  - hairline borders at about 8% white;
  - desaturate accent colours;
  - drop text weight one step, because light-on-dark looks heavier.
  [ui-ux-rules/layout-type-color.md] [ui-ux-rules/SKILL.md]
- Anchor HUD clusters to corners and edges so `expand` pushes them outward on ultrawide. Test at 1280x720, 1920x1080 and 2560x1080, and look for clipping or overlap. {aim} [ag/game-ui-ux/SKILL.md]
- Never let a panel cover the thing being shown; a reviewer reads a hidden event as "a speck". {aim} [combat-skill-polish/SKILL.md]
- Put decorative or invisible full-rect panels and HUD roots on mouse-filter Ignore, so they don't swallow clicks. [ag/godot-ui-control/SKILL.md]
- Keep a flat (non-diegetic) HUD as the default. A diegetic element (ammo on the gun) is optional and needs a flat fallback. Clamp world-space markers to the screen edge. {aim} [ag/game-ui-ux/layout-and-flow.md]

