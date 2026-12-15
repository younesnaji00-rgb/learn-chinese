// Loads the generated course data and attaches grammar points to lessons.
import type { Course, GrammarPoint, Lesson, Word, Sentence, CharInfo, Passage } from './types';
import g1 from '../content/grammar/hsk1.json';
import g2 from '../content/grammar/hsk2.json';
import g3 from '../content/grammar/hsk3.json';
import g4 from '../content/grammar/hsk4.json';
import g5 from '../content/grammar/hsk5.json';
import p1 from '../content/passages/hsk1.json';
import p2 from '../content/passages/hsk2.json';
import p3 from '../content/passages/hsk3.json';
import p4 from '../content/passages/hsk4.json';
import p5 from '../content/passages/hsk5.json';

export const GRAMMAR: GrammarPoint[] = [g1, g2, g3, g4, g5].flat() as GrammarPoint[];
export const PASSAGES = [p1, p2, p3, p4, p5].flat() as Omit<Passage, 'unlock'>[];

/** A passage unlocks once every character in it has been taught (never before its own level starts). */
export function unlockPassages(lessons: Lesson[], chars: Record<string, CharInfo>, passages: Omit<Passage, 'unlock'>[]): Passage[] {
  const taught = new Map<string, number>();
  for (const l of lessons) for (const c of l.c) if (!taught.has(c)) taught.set(c, l.n);
  const lastOfLevel = (lv: number) => lessons.filter((l) => l.l <= lv).reduce((m, l) => Math.max(m, l.n), 1);
  const firstOfLevel = (lv: number) => lessons.find((l) => l.l === lv)?.n ?? 1;
  return passages.map((p) => {
    let unlock = firstOfLevel(p.level);
    for (const c of [...p.lines.join(''), ...p.questions.flatMap((q) => [q.zh, ...q.options]).join('')]) {
      if (!chars[c]) continue; // punctuation, digits
      unlock = Math.max(unlock, taught.get(c) ?? lastOfLevel(chars[c].l));
    }
    return { ...p, unlock: Math.min(unlock, lastOfLevel(p.level)) };
  });
}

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

export function buildCourse(raw: { words: Word[]; lessons: Lesson[]; chars: Record<string, CharInfo>; sentences: Record<string, Sentence> }, grammar = GRAMMAR, passageSrc = PASSAGES): Course {
  const passages = unlockPassages(raw.lessons, raw.chars, passageSrc);
  return {
    passages, passageById: new Map(passages.map((p) => [p.id, p])),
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
