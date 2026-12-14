// Completion bars: per HSK level and per skill.
import type { Course, Skill } from './types';
import { cardId } from './types';
import type { Deck } from './srs';

export const SKILLS: Skill[] = ['reading', 'listening', 'speaking', 'writing', 'grammar'];

export interface SkillProgress { skill: Skill; done: number; total: number; started: number; pct: number }
export interface LevelProgress {
  level: number; pct: number; skills: Record<Skill, SkillProgress>;
  newWords: number; totalWords: number; lessons: { first: number; last: number; done: number; total: number };
}

/** Item ids that belong to each skill of a level. Reading/listening/speaking are about words. */
export function levelItems(course: Course, level: number): Record<Skill, string[]> {
  const words = course.words.filter((w) => w.l === level).map((w) => cardId('w', w.id));
  return {
    reading: words, listening: words, speaking: words,
    writing: Object.entries(course.chars).filter(([, c]) => c.l === level).map(([c]) => cardId('c', c)),
    grammar: course.grammar.filter((g) => g.level === level).map((g) => cardId('g', g.id)),
  };
}

export function levelProgress(course: Course, deck: Deck, level: number, lessonsDone: number, prefs: { speaking: boolean; listening: boolean }): LevelProgress {
  const items = levelItems(course, level);
  const skills = {} as Record<Skill, SkillProgress>;
  for (const s of SKILLS) {
    const ids = items[s];
    let done = 0, started = 0;
    for (const id of ids) { const c = deck[id]; if (c) started++; if (c?.skills?.[s]) done++; }
    skills[s] = { skill: s, done, total: ids.length, started, pct: ids.length ? done / ids.length : 0 };
  }
  const counted = SKILLS.filter((s) => (s !== 'speaking' || prefs.speaking) && (s !== 'listening' || prefs.listening));
  const pct = counted.reduce((a, s) => a + skills[s].pct, 0) / counted.length;
  const ls = course.lessons.filter((l) => l.l === level);
  const first = ls[0].n, last = ls[ls.length - 1].n;
  return {
    level, pct, skills,
    newWords: items.reading.length,
    totalWords: course.words.filter((w) => w.l <= level).length,
    lessons: { first, last, done: Math.max(0, Math.min(ls.length, lessonsDone - first + 1)), total: ls.length },
  };
}
