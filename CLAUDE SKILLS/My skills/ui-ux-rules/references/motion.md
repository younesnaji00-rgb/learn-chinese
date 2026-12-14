# Motion and micro-interactions

Detailed rules, one section per source post (newest first). Source: instagram.com/designmotionhq, paraphrased. Where two posts disagree, prefer the newer one; SKILL.md lists the known conflicts.

### Dd8tUtdhVYZ - View Transitions API morphs
URL: https://www.instagram.com/p/Dd8tUtdhVYZ/
Rules:
- Card to page morph: give the card image and the page header image the same view-transition-name; wrap the DOM update in document.startViewTransition in SPAs.
- List reorder: give every item a unique view-transition-name; duplicates cause the whole transition to be skipped.
- Theme toggle: animate a clip-path circle on ::view-transition-new(root) from the click point so dark mode spreads from the button.
- Modals: move the name from the button to the dialog on open so it grows from where tapped.
- Multi-page sites: use @view-transition { navigation: auto } on both pages.
- Supported in Chrome and Safari; unsupported browsers just swap instantly (progressive enhancement).
Anti-patterns: duplicate transition names.
Code/values: view-transition-name; document.startViewTransition; @view-transition { navigation: auto }

### DYAEELCKCp1 - Animation timing
URL: https://www.instagram.com/p/DYAEELCKCp1/
Rules:
- Entrances (page transitions, modals, panels): 200-300ms; faster feels broken, slower feels heavy.
- Exits: 150-200ms, faster than entrances.
- Feedback (press, hover, toggle): under 100ms.
- Attention animations (errors, notifications, wiggle, bounce): ~500-800ms.
- Stagger list items by 50ms each (not 30, not 100).
Anti-patterns: Slow feedback animations that feel laggy; exits as slow as entrances.
Code/values: 200-300ms enter, 150-200ms exit, <100ms feedback, 500-800ms attention, 50ms stagger

### DUy5XFaDHqZ - Modal premium secrets
URL: https://www.instagram.com/p/DUy5XFaDHqZ/
Rules:
- Modal entrance: spring scale from ~0.95 with opacity 0 to 1; exit scales down and fades.
- Stagger the modal's inner content in after the container.
- Backdrop: blur the page behind (backdrop-filter: blur(20px)) so the modal floats with depth.
- Micro-interactions: buttons react on hover/press (bounce), even the close button.
Anti-patterns: Modal that appears/disappears instantly with no backdrop depth or button feedback.
Code/values: scale(0.95) opacity 0 -> scale(1.0) opacity 1; backdrop-filter: blur(20px)

### DUoZ4_GDMWp - Perfect button states
URL: https://www.instagram.com/p/DUoZ4_GDMWp/
Rules:
- Hover: scale ~+5%, deepen the shadow, add a subtle glow.
- Press: scale down to 0.95x on press, bounce to 1.05x on release, shift the shadow for tactile feedback.
- Ripple on click confirms the action.
- Easing: use spring-based ease-out rather than linear (linear feels robotic).
Anti-patterns: Cheap button with no hover/press/ripple, linear motion.
Code/values: hover scale 1.05; press 0.95x, bounce 1.05x; spring easing

### DUDy5gNDBVM - Micro-interaction secrets
URL: https://www.instagram.com/p/DUDy5gNDBVM/
Rules:
- Easing: use ease-out (feels alive) instead of linear (feels robotic).
- Feedback: every tap must visibly confirm it worked; silence causes anxiety.
- Anticipation: add a small squash/wind-up before a bounce (Disney principle).
- Combine easing, feedback and anticipation so the app feels alive.
Anti-patterns: Linear motion, no tap feedback.
