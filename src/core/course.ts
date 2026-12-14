// Loads the generated course data and attaches grammar points to lessons.
import type { Course, GrammarPoint, Lesson, Word, Sentence, CharInfo } from './types';
import g1 from '../content/grammar/hsk1.json';
import g2 from '../content/grammar/hsk2.json';
import g3 from '../content/grammar/hsk3.json';
import g4 from '../content/grammar/hsk4.json';
import g5 from '../content/grammar/hsk5.json';

export const GRAMMAR: GrammarPoint[] = [g1, g2, g3, g4, g5].flat() as GrammarPoint[];

/** Spread each level's grammar points evenly over that level's lessons (first point on the level's 2nd lesson). */
export function attachGrammar(lessons: Lesson[], grammar: GrammarPoint[]): Lesson[] {
  const out = lessons.map((l) => ({ ...l, g: [] as string[] }));
  for (const level of [1, 2, 3, 4, 5]) {
    const ls = out.filter((l) => l.l === level);
    const gs = grammar.filter((g) => g.level === level);
    gs.forEach((g, i) => {
      const idx = Math.min(ls.length - 1, Math.floor(((i + 0.5) * ls.length) / gs.length));
      ls[idx].g!.push(g.id);
    });
  }
  return out;
}

export function buildCourse(raw: { words: Word[]; lessons: Lesson[]; chars: Record<string, CharInfo>; sentences: Record<string, Sentence> }, grammar = GRAMMAR): Course {
  return {
    words: raw.words, byId: new Map(raw.words.map((w) => [w.id, w])),
    lessons: attachGrammar(raw.lessons, grammar), chars: raw.chars, sentences: raw.sentences,
    grammar, grammarById: new Map(grammar.map((g) => [g.id, g])),
  };
}

export async function loadCourse(base = import.meta.env.BASE_URL): Promise<Course> {
  const get = (f: string) => fetch(`${base}data/${f}`).then((r) => { if (!r.ok) throw new Error(`${f}: ${r.status}`); return r.json(); });
  const [words, lessons, chars, sentences] = await Promise.all([get('words.json'), get('lessons.json'), get('chars.json'), get('sentences.json')]);
  return buildCourse({ words, lessons, chars, sentences });
}
