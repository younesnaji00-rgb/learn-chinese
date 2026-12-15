// Builds the queues the session runner plays: lessons, reviews, per-skill practice and tests.
import type { Course, Skill } from './types';
import { cardId, parseCardId } from './types';
import { dueCards, weakCards, State, type Deck } from './srs';
import { exerciseFor, passageExercise, rng, shuffle, distractors, toneOptions, type Exercise, type ExercisePrefs } from './exercises';
import { buildMockExam, buildWeeklyTest, type TestItem } from './testBuilder';
import { levelItems } from './progress';

export type Step =
  | { t: 'learn-word'; wordId: number }
  | { t: 'learn-char'; char: string }
  | { t: 'learn-grammar'; grammarId: string }
  | { t: 'ex'; ex: Exercise };

export interface SessionSpec {
  title: string;
  steps: Step[];
  /** graded with FSRS (lessons/reviews/practice) or scored as a test */
  mode: 'study' | 'test';
  /** lesson number this session completes, if any */
  lesson?: number;
  test?: { kind: 'weekly' | 'mock' | 'practice' | 'skill'; week: number; level?: number; skill?: Skill };
  /** keep re-showing cards still in their short learning steps at the end */
  drainLearning?: boolean;
}

const known = (deck: Deck) => new Set(Object.keys(deck).filter((id) => id[0] === 'w').map((id) => +id.slice(2)));

/** Lesson n: meet each new word (and its new characters), the lesson's grammar, then first flashcards. */
export function lessonSession(course: Course, deck: Deck, n: number, prefs: ExercisePrefs): SessionSpec {
  const les = course.lessons[n - 1];
  const steps: Step[] = [];
  const charsLeft = new Set(les.c);
  for (const wid of les.w) {
    steps.push({ t: 'learn-word', wordId: wid });
    for (const c of course.byId.get(wid)!.h) if (charsLeft.delete(c)) steps.push({ t: 'learn-char', char: c });
  }
  for (const c of charsLeft) steps.push({ t: 'learn-char', char: c });
  for (const g of les.g ?? []) steps.push({ t: 'learn-grammar', grammarId: g });
  // first flashcards: recognise every new word, write every new character, one drill per grammar point
  const rand = rng(n * 31 + 7);
  const k = known(deck);
  les.w.forEach((w) => k.add(w));
  const cards: Step[] = [
    ...les.w.map((w) => ({ t: 'ex' as const, ex: exerciseFor(course, cardId('w', w), undefined, k, prefs, rand, 'read') })),
    ...les.c.map((c) => ({ t: 'ex' as const, ex: exerciseFor(course, cardId('c', c), undefined, k, prefs, rand) })),
    ...(les.g ?? []).map((g) => ({ t: 'ex' as const, ex: exerciseFor(course, cardId('g', g), undefined, k, prefs, rand) })),
  ];
  steps.push(...shuffle(cards, rand));
  return { title: `Lesson ${n} · HSK ${les.l}`, steps, mode: 'study', lesson: n, drainLearning: true };
}

/** Ids introduced by a lesson (they enter the deck as the learner meets them). */
export function lessonCardIds(course: Course, n: number): string[] {
  const les = course.lessons[n - 1];
  return [...les.w.map((w) => cardId('w', w)), ...les.c.map((c) => cardId('c', c)), ...(les.g ?? []).map((g) => cardId('g', g))];
}

/** Today's reviews, capped. Learning cards first, then most overdue. */
export function reviewSession(course: Course, deck: Deck, now: number, prefs: ExercisePrefs, cap: number, filter: (id: string) => boolean = () => true): SessionSpec {
  const ids = dueCards(deck, now).filter(filter).slice(0, cap || undefined);
  const k = known(deck);
  const rand = rng(now % 100000);
  return { title: 'Reviews', mode: 'study', drainLearning: true, steps: ids.map((id) => ({ t: 'ex', ex: exerciseFor(course, id, deck[id], k, prefs, rand) })) };
}

export const dueCount = (deck: Deck, now: number) => dueCards(deck, now).length;

const SKILL_TYPES: Record<Skill, Exercise['type'][]> = {
  reading: ['meaning', 'read'], listening: ['listen', 'tone'], speaking: ['speak'], writing: ['write'], grammar: ['grammar'],
};

export type SkillLearnPlan =
  | { kind: 'lesson'; lesson: number }
  | { kind: 'session'; spec: SessionSpec }
  | { kind: 'blocked'; reason: string; lesson?: number };

/**
 * "Learn" on a skill card of a level.
 * Reading teaches the level's next lesson. Other skills practise the level's words you've met,
 * least-practised in that skill first. Writing and grammar can also introduce the level's next items.
 */
export function skillLearn(course: Course, deck: Deck, level: number, skill: Skill, lessonsDone: number, now: number, prefs: ExercisePrefs, size = 15): SkillLearnPlan {
  const levelLessons = course.lessons.filter((l) => l.l === level);
  const nextLesson = levelLessons.find((l) => l.n > lessonsDone)?.n;
  const items = levelItems(course, level)[skill];
  const rand = rng(now % 997 + level * 13);
  const k = known(deck);
  const credit = (id: string) => deck[id]?.skills?.[skill] ?? 0;
  const met = items.filter((id) => deck[id]);
  const byNeed = (ids: string[]) => shuffle(ids, rand).sort((a, b) => credit(a) - credit(b) || (deck[a]?.stability ?? 0) - (deck[b]?.stability ?? 0));

  if (skill === 'reading') {
    if (nextLesson) return { kind: 'lesson', lesson: nextLesson };
    const ids = byNeed(met).slice(0, size);
    return { kind: 'session', spec: { title: `HSK ${level} · Reading practice`, mode: 'study', steps: ids.map((id, i) => ({ t: 'ex', ex: exerciseFor(course, id, deck[id], k, prefs, rand, SKILL_TYPES.reading[i % 2]) })) } };
  }
  if (skill === 'writing') {
    const unmet = items.filter((id) => !deck[id]).slice(0, 5);
    const review = byNeed(met).slice(0, size - unmet.length);
    const steps: Step[] = [...unmet.map((id) => ({ t: 'learn-char' as const, char: parseCardId(id).ref })), ...[...unmet, ...review].map((id) => ({ t: 'ex' as const, ex: exerciseFor(course, id, deck[id], k, prefs, rand) }))];
    return { kind: 'session', spec: { title: `HSK ${level} · Writing`, mode: 'study', steps, drainLearning: true } };
  }
  if (skill === 'grammar') {
    const unmet = items.filter((id) => !deck[id]).slice(0, 2);
    const review = byNeed(met).slice(0, 8);
    const steps: Step[] = [...unmet.map((id) => ({ t: 'learn-grammar' as const, grammarId: parseCardId(id).ref })), ...[...unmet, ...review].map((id) => ({ t: 'ex' as const, ex: exerciseFor(course, id, deck[id], k, prefs, rand) }))];
    return { kind: 'session', spec: { title: `HSK ${level} · Grammar`, mode: 'study', steps, drainLearning: true } };
  }
  if ((skill === 'speaking' && !prefs.speaking) || (skill === 'listening' && !prefs.listening))
    return { kind: 'blocked', reason: `${skill === 'speaking' ? 'Speaking' : 'Listening'} exercises are turned off in Settings.` };
  if (!met.length) return { kind: 'blocked', reason: `Learn a lesson of HSK ${level} first. ${skill === 'speaking' ? 'Speaking' : 'Listening'} practice uses the words you've met.`, lesson: nextLesson };
  const ids = byNeed(met).slice(0, size);
  const types = SKILL_TYPES[skill];
  return {
    kind: 'session',
    spec: {
      title: `HSK ${level} · ${skill === 'speaking' ? 'Speaking' : 'Listening'}`, mode: 'study',
      steps: ids.map((id, i) => {
        let type = types[i % types.length];
        if (type === 'tone' && course.byId.get(+parseCardId(id).ref)!.pn.split(' ').length > 3) type = 'listen';
        return { t: 'ex', ex: exerciseFor(course, id, deck[id], k, prefs, rand, type) };
      }),
    },
  };
}

/** "Test" on a skill card: 20 items of the level in that skill. Items you haven't met test you out of them. */
export function skillTest(course: Course, deck: Deck, level: number, skill: Skill, week: number, now: number, prefs: ExercisePrefs, size = 20): SessionSpec {
  const rand = rng(now % 7919 + level);
  const items = levelItems(course, level)[skill];
  const met = items.filter((id) => deck[id]);
  // mostly what you've met (weakest first), topped up with unmet items so you can test ahead
  const weak = weakCards(deck, now, size, (id) => met.includes(id));
  const pool = [...new Set([...weak, ...shuffle(met, rand), ...shuffle(items, rand)])].slice(0, size);
  const k = new Set(course.words.filter((w) => w.l <= level).map((w) => w.id));
  const steps: Step[] = pool.map((id, i) => {
    if (skill === 'reading') {
      const w = course.byId.get(+parseCardId(id).ref)!;
      if (i % 2 && w.s[0]) return { t: 'ex', ex: { type: 'sentence-read', cardId: id, sentenceId: w.s[0], word: w, options: shuffle([w, ...distractors(course, w, k, 3, rand)], rand), skill: 'reading' } };
      return { t: 'ex', ex: exerciseFor(course, id, deck[id], k, prefs, rand, 'meaning') };
    }
    if (skill === 'listening') {
      const w = course.byId.get(+parseCardId(id).ref)!;
      if (i % 3 === 2 && w.pn.split(' ').length <= 3) return { t: 'ex', ex: { type: 'tone', cardId: id, word: w, ...toneOptions(w, rand), skill: 'listening' } };
      return { t: 'ex', ex: exerciseFor(course, id, deck[id], k, prefs, rand, 'listen') };
    }
    if (skill === 'speaking') return { t: 'ex', ex: exerciseFor(course, id, deck[id], k, prefs, rand, 'speak') };
    return { t: 'ex', ex: exerciseFor(course, id, deck[id], k, prefs, rand) };
  });
  // reading and listening tests end with an exam-style passage of the level
  if (skill === 'reading' || skill === 'listening') {
    const want = skill === 'listening' ? 'dialogue' : 'text';
    const ps = shuffle(course.passages.filter((p) => p.level === level && p.type === want), rand)
      .sort((a, b) => (a.unlock <= lessonsDoneOf(deck, course) ? 0 : 1) - (b.unlock <= lessonsDoneOf(deck, course) ? 0 : 1));
    if (ps[0]) steps.splice(steps.length - 2, 2, { t: 'ex', ex: { ...passageExercise(course, ps[0].id, prefs), skill } });
  }
  const name = { reading: 'Reading', listening: 'Listening', speaking: 'Speaking', writing: 'Writing', grammar: 'Grammar' }[skill];
  return { title: `HSK ${level} · ${name} test`, mode: 'test', steps, test: { kind: 'skill', week, level, skill } };
}

/** Rough "how far through the course" from the deck: the last lesson whose words you've all met. */
function lessonsDoneOf(deck: Deck, course: Course): number {
  let n = 0;
  for (const l of course.lessons) { if (l.w.every((w) => deck[cardId('w', w)])) n = l.n; else break; }
  return n;
}

/** Passage practice for a level: the next few unlocked passages you haven't passed, else the weakest. */
export function passagePractice(course: Course, deck: Deck, level: number, lessonsDone: number, prefs: ExercisePrefs, n = 3): SessionSpec | { blocked: string; lesson?: number } {
  const all = course.passages.filter((p) => p.level === level);
  const open = all.filter((p) => p.unlock <= lessonsDone);
  if (!open.length) {
    const first = all.reduce((m, p) => Math.min(m, p.unlock), Infinity);
    return { blocked: `The first HSK ${level} passage opens after lesson ${first}. It only uses characters you've learned.`, lesson: lessonsDone + 1 };
  }
  const passed = (id: string) => Object.values(deck[`p:${id}`]?.skills ?? {}).some((v) => (v ?? 0) > 0);
  const todo = [...open.filter((p) => !passed(p.id)), ...shuffle(open.filter((p) => passed(p.id)))].slice(0, n);
  return { title: `HSK ${level} · Passages`, mode: 'study', steps: todo.map((p) => ({ t: 'ex' as const, ex: passageExercise(course, p.id, prefs) })) };
}

/** Passages of a level you've passed, and how many are open to you. */
export function passageProgress(course: Course, deck: Deck, level: number, lessonsDone: number) {
  const all = course.passages.filter((p) => p.level === level);
  const done = all.filter((p) => Object.values(deck[`p:${p.id}`]?.skills ?? {}).some((v) => (v ?? 0) > 0)).length;
  return { done, total: all.length, open: all.filter((p) => p.unlock <= lessonsDone).length, pct: all.length ? done / all.length : 0 };
}

/** Typing practice: the level's words you've met (weakest typing first); from HSK 3, a few sentences as dictation. */
export function typingPractice(course: Course, deck: Deck, level: number, now: number, size = 12): SessionSpec | { blocked: string } {
  const met = course.words.filter((w) => w.l === level && deck[cardId('w', w.id)]);
  if (!met.length) return { blocked: `Learn a lesson of HSK ${level} first. Typing practice uses the words you've met.` };
  const rand = rng(now % 7907 + level);
  const typed = (id: number) => deck[cardId('w', id)]?.skills?.writing ?? 0;
  const words = shuffle(met, rand).sort((a, b) => typed(a.id) - typed(b.id)).slice(0, size);
  const steps: Step[] = words.map((w, i) => {
    const sid = w.s[0];
    const dictation = level >= 3 && i % 4 === 3 && sid && [...course.sentences[sid].zh].length <= 16;
    return { t: 'ex', ex: { type: 'type', cardId: cardId('w', w.id), word: w, ...(dictation ? { sentenceId: sid } : {}), skill: 'writing' } };
  });
  return { title: `HSK ${level} · Typing`, mode: 'study', steps };
}

const fromItems = (items: TestItem[]): Step[] => items.map((it) => ({ t: 'ex', ex: it.ex }));

export function weeklyTest(course: Course, deck: Deck, lessonsDone: number, week: number, now: number, prefs: ExercisePrefs): SessionSpec {
  return { title: `Week ${week} test`, mode: 'test', steps: fromItems(buildWeeklyTest(course, deck, lessonsDone, week, now, prefs, 40)), test: { kind: 'weekly', week } };
}
export function practiceTest(course: Course, deck: Deck, lessonsDone: number, week: number, now: number, prefs: ExercisePrefs): SessionSpec {
  return { title: 'Practice test', mode: 'test', steps: fromItems(buildWeeklyTest(course, deck, lessonsDone, week, now + 1, prefs, 20)), test: { kind: 'practice', week } };
}
export function mockExam(course: Course, deck: Deck, level: number, week: number, now: number, prefs: ExercisePrefs): SessionSpec {
  return { title: `HSK ${level} level test`, mode: 'test', steps: fromItems(buildMockExam(course, deck, level, now, prefs)), test: { kind: 'mock', week, level } };
}

/** Cards still in short-term learning steps that come due within `withinMs` (re-shown at session end). */
export function learningLeft(deck: Deck, ids: string[], now: number, withinMs = 11 * 60_000): string[] {
  return ids.filter((id) => { const c = deck[id]; return c && (c.state === State.Learning || c.state === State.Relearning) && c.due <= now + withinMs; });
}

/** Characters of a level in the order the lessons teach them. */
export function levelCharsInOrder(course: Course, level: number): string[] {
  const seen = new Set<string>(), out: string[] = [];
  for (const l of course.lessons) if (l.l === level) for (const c of l.c) if (!seen.has(c) && course.chars[c]?.l === level) { seen.add(c); out.push(c); }
  for (const [c, info] of Object.entries(course.chars)) if (info.l === level && !seen.has(c)) { seen.add(c); out.push(c); }
  return out;
}

/** Copybook practice: a full 字帖 row per character (2 trace, 1 half, 2 from memory; shorter once known). */
export function copybookSession(course: Course, deck: Deck, chars: string[], level: number): SessionSpec {
  const steps: Step[] = [];
  for (const c of chars) {
    const id = cardId('c', c);
    const isNew = !deck[id];
    if (isNew) steps.push({ t: 'learn-char', char: c });
    steps.push({ t: 'ex', ex: { type: 'write', cardId: id, char: c, skill: 'writing', rounds: isNew ? ['trace', 'trace', 'half', 'blank', 'blank'] : ['half', 'blank', 'blank'] } });
  }
  return { title: `HSK ${level} · Copybook`, mode: 'study', steps, drainLearning: false };
}
