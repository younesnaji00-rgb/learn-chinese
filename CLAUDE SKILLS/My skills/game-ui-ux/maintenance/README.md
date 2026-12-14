# Maintaining game-ui-ux

## Layout
- `SKILL.md`: the merged, numeric rules; conflicts resolved; review workflow; checklist. Keep it under about 400 lines.
- `references/<topic>.md`: source notes grouped by source, assembled from the readers' notes (one `## <topic>` section per source).
- `references/judging.md`, `sources.md`, `godot-porting.md`: written by hand.
- `references/core-rules-by-source.md`, `glossary.md`, `conflicts-raw.md`, `coverage.md`: assembled.

## Adding a source (book, article, talk notes)
1. **Get the text locally.** A PDF can be extracted with a one-file .NET 10 script using PdfPig (`#:package PdfPig@0.1.16`; `dotnet run extract.cs -- in.pdf out.txt`), with pages marked `=== PAGE n ===`. Keep the extracted text in a scratch folder, never in the skill.
2. **Split long books by chapter** (about 100–250 KB per reader). Give each reader the shared brief: own words only, never more than about 12 consecutive words of a source, a citation on every rule, numbers marked *default* when the source gives none, and the fixed headings (Core rules, hud-readability, feedback-and-game-feel, menus-navigation-settings, onboarding-and-learning, results-and-stats-screens, accessibility, competitive-shooter-conventions, review-rubric, Concepts glossary, Conflicts noticed, Coverage).
3. **Append each new notes file's sections** to the matching `references/<topic>.md` under a `## <source title> [TAG]` heading, and add rows to `sources.md` and `coverage.md`.
4. **Merge into SKILL.md:**
   - change a core rule only when the new source gives a number or contradicts it;
   - add a row to "Conflicts resolved" for every disagreement;
   - add the new tag to the sources table.
5. **Copy the skill** to `C:\Users\pc\Desktop\CLAUDE SKILLS\My skills\game-ui-ux` and update that folder's `INDEX.md` row.

## Book copies
Book notes stay paraphrased and private. Never publish this skill or commit it to a repository with a remote while it carries notes from a paid book.
