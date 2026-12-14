# Accessibility

Source notes, grouped by source. Every rule is paraphrased (no passages copied) and cited; numbers marked *default, not from source* are reasoned defaults, not findings. SKILL.md holds the merged rules and resolves the conflicts between these notes; read this file for the detail behind a rule. Tags: {aim} matters most for a fast FPS / aim-trainer HUD, {menu} for menus and settings.

## The Gamer's Brain, ch. 10–11: game UX and the usability pillars [GB]
- Offer customisation: full key remap, text size, colours, difficulty. [GB p.113, p.131–132] {menu}
- Plan for the numbers: ~8% of men have colour blindness, ~18% of people have some disability, ~14% of US adults read with difficulty. [GB p.132–133]
- Send key information two ways: colour plus symbol, sound plus text. [GB p.133]
- Avoid small, fiddly elements. Default: targets ≥32×32 px at 1080p (default, not from source). [GB p.133] {menu}
- Support left-handed and one-handed setups through the remap. [GB p.132–133]
- Pick fonts that dyslexic players can read. [GB p.118]
- Reference: gameaccessibilityguidelines.com. [GB p.132, p.134]

## The Gamer's Brain, ch. 1–9: perception, memory, attention, motivation, learning [GB]
- About 8% of men and 0.5% of women have some colour blindness, roughly 1 in 12 of a male-heavy audience. Never carry meaning by hue alone. [GB p.21]
- Sending events through two senses also covers muted or hard-of-hearing players. [GB p.57]
- Stress lowers working memory, so keep tense screens lighter. [GB p.39]

## The Gamer's Brain, ch. 12–17: engage-ability, onboarding, user research [GB]
- Make control mapping, font size and colours customisable (the flexibility pillar). [GB p.222] {menu}
- Make targets large and text legible. The source gives no sizes; default: body text ≥16 px at 1080p, targets ≥32 px (default, not from source). [GB p.179] {menu}
- Give camera shake and similar motion effects an off switch. [GB p.155]

## FPS HUD sources: Beyond the HUD [BtH], Tilford, Riot clarity, Swink, Stonehouse
- Brightness coding also serves colour-blind players [Tilford §big stark].
- Back every key state with a second channel: sound, plus haptics where available [BtH p.82, p.95–96].
- Let players disable or soften flashes and screen effects. Cap flashing at ≤ 3 Hz (default, not from source).

## Accessibility and onboarding: XAG, GAG, AbleGamers APX, Hodent articles [HF]/[HO]
- High-contrast mode separates important from unimportant, not just black from white. [XAG 102 note]
- Two-team safe default: orange vs blue, plus a lightness gap (light blue vs dark orange). Design for full-severity deficiency; prefer per-element recolour over whole-screen filters. Red/green trouble: ~8–10% of men. [GAG B: colour alone; HF §Perception] {aim}
- At least one plain sans-serif; plain alternative to decorative fonts; full character sets; sentence case for running text (1–2-word labels exempt). OS magnifier is not a fix. [XAG 101]

## Installed skills: ui-ux-rules, impeccable, design-critique, ux-copy, MengTo game skills, awesome-gamedev-agent-skills [ag]

- Text floor: XAG 101 gives 18 px at 1080p on PC (26 px for TV), scalable to 200%. Contrast: XAG 102 gives 4.5:1 for text and 3:1 for large text and key visuals. [ag/game-ui-ux/SKILL.md]
- Offer colour-blind-safe palettes and never rely on colour alone (see core rule 3). [ag/game-ui-ux/layout-and-flow.md]
- Reduced motion swaps movement for a roughly 200 ms crossfade. Progress, spinners and focus still animate. [impeccable/motion-design.md]
- Focus ring: 2 px with an offset, 3:1 against everything it can sit on, never removed without a replacement. [ui-ux-rules/accessibility-copy.md]
- Controls:
  - full remap for every action;
  - toggle or hold for aim, crouch and sprint;
  - no required chords;
  - separate sensitivity and response curve;
  - independent X/Y invert;
  - no artificial input delay.
  [ag/input-systems/buffering-and-accessibility.md] [ag/input-systems/SKILL.md]
- Localisation: allow about 30% extra length (German), let containers size to content, and keep whole sentences as single strings. [impeccable/ux-writing.md] [ag/game-ui-ux/layout-and-flow.md]

