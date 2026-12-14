# Forms and inputs

Detailed rules, one section per source post (newest first). Source: instagram.com/designmotionhq, paraphrased. Where two posts disagree, prefer the newer one; SKILL.md lists the known conflicts.

### DeT0na6D8X8 - Checkout trust (Stripe)
URL: https://www.instagram.com/p/DeT0na6D8X8/
Rules:
- Keep the order summary beside the form, and the total on the pay button matches it.
- Show the card brand logo inside the field after the first digit.
- Do not turn fields red mid-typing; validate on leaving the field, then flag missing digits.
- Put Apple Pay / Google Pay above the card fields.
- Single-column form; labels above fields so they stay visible while typing.
Anti-patterns: premature red errors; multi-column checkout.

### DeJlOw2ho-y - Five signup form mistakes
URL: https://www.instagram.com/p/DeJlOw2ho-y/
Rules:
- Use a real label above the field (or floating label that moves up on focus); never placeholder-as-label.
- Validate on blur; after the first error, re-validate on every keystroke and clear the error as soon as fixed.
- Reserve space under each field for errors so the submit button never moves.
- On submit, show a summary at the top linking to every broken field.
- Style the browser autofill state deliberately (Chrome's pale blue is a bright block on dark forms): match surface, keep text readable.
- Use inputmode="numeric" with text type for postal codes etc., not type=number (spinners, accepts "e", changes on scroll).
Anti-patterns: placeholder labels; errors on first keystroke; jumping submit; type=number for codes.
Code/values: inputmode="numeric"

### DcYUpuzthq- - Prevent double submit
URL: https://www.instagram.com/p/DcYUpuzthq-/
Rules:
- Disable the submit button the instant it is tapped; one intent = one request.
- Replace the label with a spinner inside the same button with the width locked so nothing shifts.
- Also guard the handler in code and send a server-side idempotency key; disabling the UI alone is not enough.
- On success morph spinner to a check and hold it for a full beat before navigating.
- On error, restore the button and say why on the button itself.
- Re-enable only when the real request resolves, not on a timer.
Anti-patterns: timer-based re-enable, layout shift when spinner appears.

### DbvCsRetjhR - Disabled buttons
URL: https://www.instagram.com/p/DbvCsRetjhR/
Rules:
- Avoid disabled submit buttons: they leave the tab order, screen readers skip them, gray-on-gray fails contrast, and tooltips never fire on them.
- Keep the button live; on click validate, highlight the blocking fields, and move focus to the first.
- Disabled and loading are different: during a request keep focus, show a spinner, and set aria-busy rather than graying out.
Anti-patterns: gray disabled button with unreachable tooltip explanation.
Code/values: aria-busy

### DbX0IKMtBKr - Settings page system
URL: https://www.instagram.com/p/DbX0IKMtBKr/
Rules:
- Match save model to blast radius: toggles apply instantly; identity fields use a save bar with cancel.
- Group settings by task, hide advanced behind one click (Stripe: payments, billing, team).
- Add search that finds any nested setting, highlights the match and shows its path.
- Mark changed settings with a dot and a per-setting reset (VS Code style) so experimenting is safe.
- Quarantine destructive actions at the page bottom with a red border; require typing the resource name, button stays disabled until it matches.
Anti-patterns: 40 settings in one flat list; one-click delete.

### DbIaxSzNg97 - Inline editing
URL: https://www.instagram.com/p/DbIaxSzNg97/
Rules:
- Signal editable text subtly: pencil icon on hover plus a soft background tint; with no signal users never discover they can edit.
- Display-to-input swap must keep every pixel identical: same font, size, padding; make the input border transparent - because any layout jump breaks the illusion.
- Enter commits, Escape cancels.
- Pick one blur rule (save on click-away like Notion, or discard like spreadsheets) and apply it consistently everywhere.
- Save optimistically; on server failure roll back, keep the user's draft, and explain why.
- Match editing mode to cost of a typo: everything-editable (Airtable) for low-risk data, explicit "edit" action for risky data.
Anti-patterns: Input that shifts layout on click; no affordance for editability; inconsistent blur behavior.
Code/values: border: transparent on the input

### DaPx5yytc9Q - Form validation timing
URL: https://www.instagram.com/p/DaPx5yytc9Q/
Rules:
- Validate on blur (when leaving the field), not only on submit and not on every keystroke.
- Once a field is in error, switch it to live validation and clear the error the moment it becomes valid.
- Show a positive confirmation (green check) for valid fields, not only errors.
Anti-patterns: Errors all at once on submit; "invalid email" after the first typed letter.

### DZ7NPPItOoJ - Password creation UX
URL: https://www.instagram.com/p/DZ7NPPItOoJ/
Rules:
- Strength is entropy; length beats symbol rules ("P@ssw0rd" passes checkboxes but is weak).
- Show the requirements checklist while typing; tick each live, never reveal rules after submit.
- Use a growing strength meter that coaches in real time.
- Provide a show/hide (eye) toggle to prevent typos from masked dots.
- Never block paste (password managers); offer a one-tap generated password.
Anti-patterns: Rules revealed after failed submit; paste blocking.

### DZmkBhghnD8 - OTP input
URL: https://www.instagram.com/p/DZmkBhghnD8/
Rules:
- Handle paste: strip spaces and distribute one digit per box.
- Auto-advance on digit; Backspace on an empty box moves back.
- Model as one string value split across slots, not six independent states.
- On mobile use numeric input mode and autocomplete one-time-code for SMS autofill.
- "Resend code" gated behind a ~30s timer to avoid rate-limit hammering.
- Wrong code: shake, clear, refocus box one; right code: lock all boxes green.
Code/values: inputmode="numeric"; autocomplete="one-time-code"; 30s resend timer

### DZZ5y8cNZiE - Card number input
URL: https://www.instagram.com/p/DZZ5y8cNZiE/
Rules:
- Group digits 4-4-4-4 while typing; detect brand from first digit (4 Visa, 5 Mastercard) and show logo instantly.
- Keep caret position correct after inserting formatting spaces.
- Validate on blur; do not show error on first keystroke (red = done and wrong, not unfinished).
- On paste, strip dashes/noise and reformat; never reject a value you can clean.
- Display masked, store raw digits underneath.

### DYzSokhRAXG - Multi-step wizard form
URL: https://www.instagram.com/p/DYzSokhRAXG/
Rules:
- Chunk long forms (12 fields) into ~4 steps grouped by context (personal, shipping, payment, review).
- Show progress (bar, numbered dots or step labels) so the end feels close.
- Validate within each step and block Next when invalid.
- Persist state every step; Back and refresh preserve data.
Anti-patterns: One wall of fields; errors surfaced only at the final step.

### DYed0IGNeF3 - Date picker
URL: https://www.instagram.com/p/DYed0IGNeF3/
Rules:
- Offer presets (today, yesterday, last 7 days, last 30 days, last quarter) plus a custom range; presets cover ~90% of cases.
- Highlight the selected range, paint a hover preview, click once for start and again for end, allow dragging the edges to refine.
- Show two months side by side (three on widescreens) so ranges crossing months do not need repeated "next" clicks.
- Keyboard: arrows move the cursor, typing a date directly works, Enter validates, Escape cancels, PageUp/PageDown = month, Shift+PageUp/Down = year.
- On mobile use a full-screen sheet, not a popover: vertical scrolling calendar, today anchored at top, big confirm button at bottom.
Anti-patterns: Single-month picker needing many clicks to reach a date; popover calendar on mobile.

### DXthiVKNCDd - Six input states
URL: https://www.instagram.com/p/DXthiVKNCDd/
Rules:
- Default: label outside the field, helper text below; never use the placeholder as the label.
- Focus: focus ring needs 3:1 contrast against the background; soft low-contrast blue glows fail.
- Error: combine a color shift, an icon and a message below; a red border alone is invisible to ~12% of users (color vision deficiency).
- Success: a green check inside the field rather than a toast.
- Disabled: use a grayscale background with not-allowed cursor, not opacity 50%; keep field visible to screen readers.
- Loading: spinner inside the input, input disabled, to prevent double submit in async forms.
- Design all six states; a missing one reads as a bug.
Anti-patterns: Placeholder-only labels; color-only error; opacity 50% disabled.
Code/values: focus ring contrast 3:1
