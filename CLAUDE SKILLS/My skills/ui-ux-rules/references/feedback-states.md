# Feedback, loading, errors, success, undo

Detailed rules, one section per source post (newest first). Source: instagram.com/designmotionhq, paraphrased. Where two posts disagree, prefer the newer one; SKILL.md lists the known conflicts.

### DZ2Dp5wt0pJ - Drag-and-drop / upload UX
URL: https://www.instagram.com/p/DZ2Dp5wt0pJ/
Rules:
- A drop zone must react while dragging over: border change, glow, and copy change (three signals before the drop).
- Show real progress (percent + time left) instead of a spinner so users can decide to wait or leave.
- On failure (e.g. at 90%) keep the file loaded and offer inline retry/resume in one tap; never force a restart.
- Confirm received files with thumbnail, type, and size, not just a file name.
- For multiple files, give each its own progress and retry; one failure never blocks the others.
Anti-patterns: silent drop zone, spinner-only upload, restart-from-scratch on failure, file name as sole feedback.

### DUEjWRukT_2 - Three tricks to make apps feel fast
URL: https://www.instagram.com/p/DUEjWRukT_2/
Rules:
- Show skeleton screens of the real layout (with shimmer) instead of blank space while loading.
- Use optimistic UI: show success immediately on tap, do not wait for the server.
- Progress bars: start fast, slow toward the end; users remember the quick start and perceive it as faster.
Anti-patterns: blank screen while loading; waiting for server before showing result.

### DfZczSUBFdg - Skeletons beat spinners
URL: https://www.instagram.com/p/DfZczSUBFdg/
Rules:
- Use skeletons instead of spinners; they show what is coming.
- Match real content shapes: circle for avatar, short bar for name, long lines for text.
- Shimmer moves left to right (reading direction); reverse feels broken.
- No layout jump: loaded data fills each block's exact slot.
- For actions use optimistic UI: show the like instantly, roll back quietly if the server fails.
Anti-patterns: generic spinner; shimmer right-to-left; layout shift on load.

### DewJMeuBL_s - Permission prompts (notifications, camera)
URL: https://www.instagram.com/p/DewJMeuBL_s/
Rules:
- Never request notification permission on first launch; ask right after the user triggers the feature that needs it (e.g. after setting the first reminder).
- Show your own pre-permission card first - a "no" on it costs nothing, while a "no" on the iOS system dialog is permanent (app can never ask again).
- The card states the concrete benefit ("a reminder at 8 every evening"), not a vague line about notifications.
- If refused, keep the feature's toggle visible but disabled, with a link next to it that opens system settings - never a dead end.
- Request camera only when the user taps scan; one permission request at a time, right after the feature is requested.
Anti-patterns: Permission dialog on first launch; vague "enable notifications" copy.
Code/values: 8 pm reminder example

### DeeHlr8BpLe - Raycast-style instant feel
URL: https://www.instagram.com/p/DeeHlr8BpLe/
Rules:
- Show the previous results immediately and replace them row by row with fresh ones; a thin progress line under the search bar signals work - no spinner.
- A bottom bar always names the primary action and its key (Enter, Cmd-K) so shortcuts are learned without a tutorial.
- Cmd-K opens a secondary action palette on the selected row; every action shows its own shortcut.
- Blur the background behind the window instead of darkening it so context stays visible while the list stays readable.
Anti-patterns: blocking spinner; dark scrim.

### DdtNKkqNu5q - Success states
URL: https://www.instagram.com/p/DdtNKkqNu5q/
Rules:
- Say specifically what happened ("Invoice sent to Northwind Labs, due October 12th"), not a generic "Success".
- Offer the next action (view, send another); a bare checkmark is a dead end.
- Dismissal follows stakes: low-stakes save gets a toast gone in 4 seconds; a payment gets a persistent page with receipt and email.
- Leave one open loop (track payment, share report, invite team).
- Celebration scales with rarity: no confetti on every save; reserve for e.g. first invoice paid.
Anti-patterns: vague success; confetti everywhere.
Code/values: 4s toast

### DcS6-2ltaLc - Copy to clipboard
URL: https://www.instagram.com/p/DcS6-2ltaLc/
Rules:
- Flip the copy icon to a check instantly (no spinner/delay), hold ~2 seconds, then fade back.
- Copy the raw value, not a formatted span with line breaks or zero-width characters.
- Announce "Copied" through an aria-live region for screen readers.
- Clipboard API fails silently on insecure origins; fall back to execCommand copy so the button doesn't lie.
Anti-patterns: check that stays forever, silent icon change, copying formatted markup.
Code/values: check hold ~2s; aria-live region

### DbQJvWxty4v - Auto save system
URL: https://www.instagram.com/p/DbQJvWxty4v/
Rules:
- Debounce saves: wait 800ms of silence after typing, then one write; never save on every keystroke.
- Show a status pill as a state machine (typing, saving, saved, offline, error) and never let it lie.
- Offline: queue edits locally, show a count badge, drain oldest first on reconnect.
- Two tabs/devices: merge or warn; never silently last-write-wins.
- Warn on closing with unsaved work (beforeunload).
Anti-patterns: silent overwrite, status pill that says saved when it isn't.
Code/values: debounce 800ms

### Dam5kJONlIN - Undo vs confirmation on delete
URL: https://www.instagram.com/p/Dam5kJONlIN/
Rules:
- Prefer instant action + undo (toast ~5s) over "Are you sure?" - confirmation punishes everyone for one mistake.
- Implement deletion as a state (deleted flag, ~30 days in trash, then purge), not an immediate destroy.
- For truly irreversible actions keep friction: require typing the resource name (GitHub repo delete).
- Offer a multi-step undo stack (Cmd/Ctrl+Z) for editors, not just one toast.
- Delayed send (Gmail ~10s) lets users catch typos/wrong recipients - the delay is the feature.
Anti-patterns: Confirm dialogs on reversible actions.
Code/values: 5s undo; 30-day trash; 10s send delay

### DaclzgJNUeQ - Optimistic UI
URL: https://www.instagram.com/p/DaclzgJNUeQ/
Rules:
- Update UI immediately on low-risk actions (like), sync in background, reconcile when server replies.
- Under ~400ms feels instant; beyond that a spinner reads as broken.
- On failure roll back visibly (like undoes, count restores).
- Never fake optimism for payments, transfers or irreversible actions - show the real pending state.
Anti-patterns: Waiting for server before any visual change on trivial actions; optimistic payment confirmation.
Code/values: 400ms perceived-instant threshold

### DY4MoMjtBhP - Notification system
URL: https://www.instagram.com/p/DY4MoMjtBhP/
Rules:
- Choose surface by severity: new message = toast; degraded service = banner; card declined = modal; unread count = badge.
- Toast auto-dismiss ~4s; add Undo for destructive actions.
- Banner persists until user dismisses; modal demands a choice; badge stays until cleared.
- Stack toasts neatly; never stack modals.
Anti-patterns: Mixing surfaces by habit; multiple modals.
Code/values: toast 4s

### DX84_9QKwCF - Error states
URL: https://www.instagram.com/p/DX84_9QKwCF/
Rules:
- Classify errors (validation, network, server, permission) and give each a different visual pattern; do not show a 500-style modal for a typo.
- Every error needs a way out: retry, refresh, contact support.
- Match container to severity: inline for recoverable, toast for transient, modal only when nothing else works.
- Write human messages ("Lost connection, reconnecting in 5 seconds") instead of "An error occurred".
- Use inline validation (prevents most errors), keep submit disabled until valid, show progress.
Anti-patterns: Dead-end errors; overusing modals; generic error text.

### DXW0KiCslIW - Loading as a system
URL: https://www.instagram.com/p/DXW0KiCslIW/
Rules:
- Under 300ms: show nothing; a flash of loader reads as a bug.
- Skeleton: when the layout shape is known (cards, lists, articles) and wait is over 300ms.
- Spinner: short waits under 3s of unknown duration; never for full-page loads.
- Progress bar: when percentage is known or wait exceeds 3s (uploads, installs); builds trust.
- Optimistic UI for mutations that succeed ~99% of the time (likes, saves, bookmarks); show result instantly and roll back on failure.
Anti-patterns: Skeletons for everything; spinners on full pages; flashing loaders.
Code/values: 300ms, 3s thresholds

### DXMgbFOsjFu - Empty states
URL: https://www.instagram.com/p/DXMgbFOsjFu/
Rules:
- Never leave a blank screen; add a small illustration.
- Write human copy, not log-file/corporate language.
- Always include a primary action that is the next step (not "refresh").
- Design four distinct empties: first run, no results, error, filtered out.
- Use the empty state to teach what the feature does.
Anti-patterns: Blank screen; "refresh" as the only action.

### DWzKurXMLn4 - Skeleton loading psychology
URL: https://www.instagram.com/p/DWzKurXMLn4/
Rules:
- Prefer skeletons to spinners: they preview what is coming.
- Shimmer moves left to right (reading direction); reverse feels off.
- Match skeleton shapes to real content: circle for avatars, short line for names, long lines for text; avoid generic rectangles.
- Use optimistic UI for likes etc.; roll back if the server fails.
Anti-patterns: Generic gray rectangles; right-to-left shimmer.

### DUUAQyljIz9 - Typing indicator manipulation
URL: https://www.instagram.com/p/DUUAQyljIz9/
Rules:
- Awareness note: apps add artificial delay to typing indicators (1.5s real typing shown as ~6s, ~4x) to build anticipation; avoid fake duration/ghost-typing patterns (indicator then nothing sent) in ethical products.
- If using a typing indicator, tie it to real activity and clear it when typing stops.
Anti-patterns: Fake delay (e.g. await delay(4000)) before send; ghost typing that vanishes with nothing sent.
Code/values: showTypingIndicator(); await delay(4000); sendMessage(text);
