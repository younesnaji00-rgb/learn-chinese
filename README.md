# HSK Sprint

A Chinese course for the **2025 HSK syllabus, levels 1–5** (3,600 words, 1,527 characters, 173 grammar points), paced to finish by **31 Dec 2027**. It installs on Android phones and tablets as an offline app.

**Open it:** https://younesnaji00-rgb.github.io/learn-chinese/ (in Chrome, then ⋮ → *Install app*).

- 288 daily mini-lessons (6 a week) that become spaced-repetition flashcards (FSRS)
- A test every 7th day on everything learned so far, plus an HSK-style mock exam per level and a practice test any time
- Speaking: Google speech recognition when available, an offline Vosk model otherwise, and an offline tone checker
- Writing: copybook (字帖) practice — trace, half the strokes, then from memory — with pressure-sensitive ink for stylus and finger; every stroke checked for shape, direction and order
- Grammar: build each sentence tile by tile from the English, with distractor words
- Progress per level and per skill (reading, listening, speaking, writing, grammar); backup/restore in Settings

## Develop
```bash
npm ci
npm run data   # builds public/data and public/strokes from the npm sources
npm run dev
npm test
```
Pushing to `main` builds and deploys to GitHub Pages (`.github/workflows/deploy.yml`).

## Credits
Word list: 2025 HSK syllabus (`hsk3.1-syllabus`, `@leonsilicon/hsk3.1`). Meanings: CC-CEDICT (CC BY-SA 4.0). Example sentences: `hsk-sentences-audio` (CC BY-SA). Stroke data: Make Me a Hanzi / `hanzi-writer-data` (Arphic Public License). Offline speech: Vosk (Apache 2.0). Character components (`src/content/components.json`, built by `scripts/build-components.mjs`): Make Me a Hanzi `dictionary.txt`, derived from Unihan and CJKlib, under the GNU LGPL 3.0 or later. Passages, grammar notes and extra example sentences were written for this app.
