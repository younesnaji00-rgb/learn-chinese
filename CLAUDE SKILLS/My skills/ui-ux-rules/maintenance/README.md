# Maintaining this skill

The skill merges several sources: the @designmotionhq Instagram posts, plus one file per
book. Rules in SKILL.md carry a source tag: no tag means designmotionhq, `[RUI]` means
Refactoring UI. Conflicts between sources are settled in SKILL.md.

## Refreshing the Instagram part

Built 2026-11-16 from all 150 posts. To add newer posts, ask Claude to "refresh the
designmotionhq part of the ui-ux-rules skill" and point it here. The pipeline needs a
Python venv with instaloader, faster-whisper and pillow, plus yt-dlp and ffmpeg from
winget.

1. `list.py <out posts.json>`: list the posts and their captions (anonymous, no login).
2. `dl.py <media dir> <shortcodes...>`: download posts slowly; skips the ones it already
   has.
3. `asr.py <media dir>`: make a local transcript of each video (costs no tokens).
4. `sheet.sh <post dir>` / `carousel.py`: make a 7x4 frame grid per post (~1.5k tokens if
   viewed).
5. `bundle.py <ig dir> 25`: build batches of caption + transcript + grid path.
6. Sonnet helpers write notes per batch, then run `refs.py <notes dir> <skill>/references`.
   It rewrites only the 11 topic files, so book files and sources.md are safe.
7. Update the SKILL.md core rules by hand, and only if a new post adds or changes a rule.

## Adding a book

1. Save the PDF in a folder and give Claude the path. Don't attach it in the chat: an
   attached PDF sends every page as an image too, which costs far more than extracting the
   text locally.
2. Claude checks that the PDF holds real text, not scans, extracts the text locally, and
   writes `references/<book>.md` with the rules paraphrased by chapter.
3. Claude merges the core rules into SKILL.md with a new source tag, adds any conflicts to
   the "<book> vs ..." table, and adds a row under "Books" in `references/sources.md`.
4. Ask Claude to re-copy the skill to `Desktop\CLAUDE SKILLS` afterwards.

## Refreshing the saved collection

The collection is private, so Claude can't open it. Logging in with the user's browser
cookies was blocked by Claude Code's safety check on 2026-11-25. The working route:

1. The user opens the collection in Firefox, scrolls to the bottom and saves it with Ctrl+S
   ("Web Page, complete").
2. `saved_codes.py <saved .htm> <ig dir>/codes.json`: pulls out the post links.
3. Download each post anonymously with yt-dlp, one every ~4 s:
   `yt-dlp --write-info-json -o "<ig>/media/<sc>/%(id)s.%(ext)s" https://www.instagram.com/<reel|p>/<sc>/`.
   Anonymous instaloader failed for every post. yt-dlp gets reels but not the images in
   photo carousels (caption only).
4. `saved_meta.py <ig dir>` → posts.json. Then run `asr.py` and `sheet.sh` as above (use
   1 frame/s for reels under ~25 s, since those flash site names).
5. `saved_bundle.py <ig dir> 13`: batches (edit its skip list for posts already covered).
6. Sonnet helpers write notes per batch. Then merge them by hand into
   `references/saved-reels.md`, which `refs.py` never touches: rules in §1, AI workflows
   in §2, tools in §3, one row per post in §4. Update SKILL.md only for new rules or
   conflicts.
