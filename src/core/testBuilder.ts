// Weekly tests and end-of-level mock exams.
import type { Course, Skill, Word } from './types';
import { cardId } from './types';
import type { Deck } from './srs';
import { weakCards } from './srs';
import { distractors, exerciseFor, passageExercise, rng, shuffle, type Exercise, type ExercisePrefs } from './exercises';
import { weekOfLesson } from './schedule';

export type TestKind = 'weekly' | 'mock' | 'practice' | 'skill';
export interface TestSpec { kind: TestKind; week: number; level?: number; skill?: Skill }
export interface TestItem { ex: Exercise }
export interface TestResult {
  kind: TestKind; week: number; level?: number; skill?: Skill; date: number;
  bySkill: Partial<Record<Skill, { right: number; total: number }>>; score: number; missed: string[];
}

/** Cards learned in lessons 1..lessonsDone, split into "this week" and "earlier". */
function learnedCards(course: Course, lessonsDone: number, week: number) {
  const thisWeek: string[] = [], earlier: string[] = [];
  for (const les of course.lessons.slice(0, lessonsDone)) {
    const ids = [...les.w.map((w) => cardId('w', w)), ...les.c.map((c) => cardId('c', c)), ...(les.g ?? []).map((g) => cardId('g', g))];
    (weekOfLesson(les.n) === week ? thisWeek : earlier).push(...ids);
  }
  return { thisWeek, earlier };
}

/**
 * Weekly test: everything learned so far, weighted 40% this week, 30% weakest cards, 30% random earlier.
 * Each item's exercise type is chosen to balance the five skills.
 */
export function buildWeeklyTest(course: Course, deck: Deck, lessonsDone: number, week: number, now: number, prefs: ExercisePrefs, size = 40): TestItem[] {
  const rand = rng(week * 7919 + lessonsDone);
  const { thisWeek, earlier } = learnedCards(course, lessonsDone, week);
  const all = [...thisWeek, ...earlier];
  if (!all.length) return [];
  const picked = new Set<string>();
  const take = (src: string[], n: number) => { for (const id of shuffle(src, rand)) { if (picked.size >= size || n <= 0) break; if (!picked.has(id)) { picked.add(id); n--; } } };
  const learnedSet = new Set(all);
  take(thisWeek, Math.round(size * 0.4));
  take(weakCards(deck, now, Math.round(size * 0.3) * 2, (id) => learnedSet.has(id)), Math.round(size * 0.3));
  take(earlier, size - picked.size);
  take(all, size - picked.size);

  const known = new Set(all.filter((id) => id[0] === 'w').map((id) => +id.slice(2)));
  // one exam-style passage you've unlocked: alternate dialogue / text week by week, fresh ones first
  const passages = unlockedPassages(course, lessonsDone);
  const wantDialogue = week % 2 === 1 && prefs.listening;
  const pickP = [...shuffle(passages.filter((p) => (p.type === 'dialogue') === wantDialogue), rand), ...shuffle(passages, rand)]
    .sort((a, b) => (deck[`p:${a.id}`] ? 1 : 0) - (deck[`p:${b.id}`] ? 1 : 0))[0];
  const passageItems: TestItem[] = pickP ? [{ ex: passageExercise(course, pickP.id, prefs) }] : [];
  // from HSK 3 on, the exam is typed: weekly tests add typing the word with pinyin
  const curLevel = course.lessons[Math.max(0, Math.min(course.lessons.length, lessonsDone) - 1)]?.l ?? 1;
  const typing = prefs.typing !== false && curLevel >= 3;
  const wordTypes: Exercise['type'][] = ['meaning', 'listen', ...(prefs.speaking ? ['speak' as const] : []), 'tone', 'read', ...(typing ? ['type' as const] : [])];
  let i = 0;
  const items: TestItem[] = shuffle([...picked].slice(0, size - passageItems.length), rand).map((id) => {
    let force: Exercise['type'] | undefined;
    if (id[0] === 'w') {
      force = wordTypes[i++ % wordTypes.length];
      // the self-graded "read" card isn't a fair test item: test reading with a sentence instead
      if (force === 'read') {
        const w = course.byId.get(+id.slice(2))!;
        const sid = w.s[0];
        if (sid) return { ex: sentenceRead(course, w, sid, known, rand) };
        force = 'meaning';
      }
      if (force === 'tone' && course.byId.get(+id.slice(2))!.pn.split(' ').length > 3) force = 'listen';
      if (!prefs.listening && (force === 'listen' || force === 'tone')) force = 'meaning';
    }
    return { ex: exerciseFor(course, id, deck[id], known, prefs, rand, force) };
  });
  return [...items, ...passageItems];
}

/** Passages whose characters have all been taught by lesson `lessonsDone`. */
export function unlockedPassages(course: Course, lessonsDone: number) {
  return course.passages.filter((p) => p.unlock <= lessonsDone);
}

function sentenceRead(course: Course, word: Word, sentenceId: string, known: Set<number>, rand: () => number): Exercise {
  return { type: 'sentence-read', cardId: cardId('w', word.id), sentenceId, word, options: shuffle([word, ...distractors(course, word, known, 3, rand)], rand), skill: 'reading' };
}

/**
 * Mock exam for an HSK level, in the spirit of the real paper:
 * listening (sentence audio -> meaning), reading (fill the word into a sentence),
 * writing (handwrite characters, order words into a sentence).
 */
export function buildMockExam(course: Course, deck: Deck, level: number, now: number, prefs: ExercisePrefs): TestItem[] {
  const rand = rng(level * 104729 + Math.floor(now / 86_400_000));
  const words = course.words.filter((w) => w.l <= level);
  const known = new Set(words.map((w) => w.id));
  const levelWords = shuffle(words.filter((w) => w.l === level && w.s.length), rand);
  const items: TestItem[] = [];
  // Listening: 15 sentences -> choose the English meaning
  if (prefs.listening) {
    const sents = levelWords.slice(0, 15);
    for (const w of sents) {
      const sid = w.s[0];
      const others = shuffle(levelWords.filter((x) => x.id !== w.id && x.s[0] !== sid).slice(0, 30), rand).slice(0, 3).map((x) => course.sentences[x.s[0]].en);
      items.push({ ex: { type: 'sentence-listen', cardId: cardId('w', w.id), sentenceId: sid, options: shuffle([course.sentences[sid].en, ...others], rand), answer: course.sentences[sid].en, skill: 'listening' } });
    }
  }
  // Listening part 2: two dialogues with questions, like the paper's longer conversations
  const lp = shuffle(course.passages.filter((p) => p.level === level), rand);
  if (prefs.listening) for (const p of lp.filter((p) => p.type === 'dialogue').slice(0, 2)) items.push({ ex: passageExercise(course, p.id, prefs) });
  // Reading: 15 gap-fills, then two texts with questions
  for (const w of levelWords.slice(15, 30)) items.push({ ex: sentenceRead(course, w, w.s[0], known, rand) });
  for (const p of lp.filter((p) => p.type === 'text').slice(0, 2)) items.push({ ex: passageExercise(course, p.id, prefs) });
  // Grammar: 8 drills from the level
  for (const g of shuffle(course.grammar.filter((g) => g.level === level), rand).slice(0, 8))
    items.push({ ex: { type: 'grammar', cardId: cardId('g', g.id), grammarId: g.id, drill: Math.floor(rand() * g.drills.length), skill: 'grammar' } });
  // Writing: 8 characters of the level
  const chars = shuffle(Object.entries(course.chars).filter(([, c]) => c.l === level).map(([c]) => c), rand).slice(0, 8);
  for (const c of chars) items.push({ ex: { type: 'write', cardId: cardId('c', c), char: c, skill: 'writing', rounds: ['blank'] } });
  // Typing (HSK 3+, as on the computer-based exam): 5 short sentences as dictation
  if (level >= 3 && prefs.typing !== false) {
    const short = levelWords.slice(36).filter((w) => [...course.sentences[w.s[0]].zh].length <= 14).slice(0, 5);
    for (const w of short) items.push({ ex: { type: 'type', cardId: cardId('w', w.id), word: w, sentenceId: w.s[0], skill: 'writing' } });
  }
  // Speaking: 6 words
  if (prefs.speaking) for (const w of levelWords.slice(30, 36)) items.push({ ex: { type: 'speak', cardId: cardId('w', w.id), word: w, skill: 'speaking' } });
  void deck;
  return items;
}

/**
 * Score a test. `parts[i]`, when given, is how many questions of a multi-question item (a passage)
 * were right: each question counts as one mark, like on the real paper.
 */
export function scoreTest(spec: TestSpec, items: TestItem[], correct: boolean[], now: number, parts: ({ right: number; total: number } | undefined)[] = []): TestResult {
  const bySkill: TestResult['bySkill'] = {};
  const missed: string[] = [];
  let right = 0, total = 0;
  items.forEach((it, i) => {
    const s = (bySkill[it.ex.skill] ??= { right: 0, total: 0 });
    const p = parts[i] ?? { right: correct[i] ? 1 : 0, total: 1 };
    s.total += p.total; s.right += p.right;
    total += p.total; right += p.right;
    if (!correct[i]) missed.push(it.ex.cardId);
  });
  return { kind: spec.kind, week: spec.week, level: spec.level, skill: spec.skill, date: now, bySkill, score: total ? Math.round((100 * right) / total) : 0, missed: [...new Set(missed)] };
}
