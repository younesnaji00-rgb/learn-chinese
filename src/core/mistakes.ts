// The mistakes notebook: what you keep getting wrong, and a drill that practises it in the skill you missed.
import type { Course, Skill } from './types';
import { parseCardId } from './types';
import type { CardState, Deck } from './srs';
import { State } from './srs';
import { exerciseFor, passageExercise, rng, type Exercise, type ExercisePrefs } from './exercises';
import type { SessionSpec } from './session';

const DAY = 86_400_000;
export interface Mistake { id: string; misses: number; lastMiss: number; skill: Skill; weight: number }

const defaultSkill = (id: string): Skill => ({ c: 'writing', g: 'grammar' } as Record<string, Skill>)[id[0]] ?? 'reading';

/** Still-open mistakes: missed 2+ times, or missed once and not yet relearned; within the last `days`. */
export function mistakes(deck: Deck, now: number, days = 60): Mistake[] {
  const out: Mistake[] = [];
  for (const [id, c] of Object.entries(deck)) {
    if (!c.misses || !c.lastMiss) continue;
    if (c.lastMiss <= (c.cleared ?? 0) || now - c.lastMiss > days * DAY) continue;
    const weak = c.state === State.Relearning || c.state === State.Learning;
    if (c.misses < 2 && !weak) continue;
    out.push({ id, misses: c.misses, lastMiss: c.lastMiss, skill: mostMissed(c, id), weight: c.misses * Math.exp(-(now - c.lastMiss) / (21 * DAY)) });
  }
  return out.sort((a, b) => b.weight - a.weight || b.lastMiss - a.lastMiss);
}

function mostMissed(c: CardState, id: string): Skill {
  const e = Object.entries(c.missBy ?? {}).sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))[0];
  return (e?.[0] as Skill) ?? defaultSkill(id);
}

/** The exercise that practises a mistake in the skill it was missed in. */
export function drillExercise(course: Course, deck: Deck, m: Mistake, prefs: ExercisePrefs, rand: () => number): Exercise {
  const { kind, ref } = parseCardId(m.id);
  const known = new Set(Object.keys(deck).filter((k) => k[0] === 'w').map((k) => +k.slice(2)));
  if (kind === 'p') return passageExercise(course, ref, prefs);
  if (kind === 'c') return { type: 'write', cardId: m.id, char: ref, skill: 'writing', rounds: ['half', 'blank'] };
  if (kind === 'g') return exerciseFor(course, m.id, deck[m.id], known, prefs, rand);
  const w = course.byId.get(+ref)!;
  const force: Exercise['type'] =
    m.skill === 'listening' ? (prefs.listening ? (w.pn.split(' ').length <= 3 ? 'tone' : 'listen') : 'meaning')
    : m.skill === 'speaking' ? (prefs.speaking ? 'speak' : 'meaning')
    : m.skill === 'writing' ? (prefs.typing !== false ? 'type' : 'meaning')
    : 'meaning';
  return exerciseFor(course, m.id, deck[m.id], known, prefs, rand, force);
}

export function mistakesDrill(course: Course, deck: Deck, list: Mistake[], prefs: ExercisePrefs, now: number, size = 20): SessionSpec {
  const rand = rng(now % 9973);
  const exists = (id: string) => { const { kind, ref } = parseCardId(id); return kind === 'w' ? course.byId.has(+ref) : kind === 'c' ? !!course.chars[ref] : kind === 'g' ? course.grammarById.has(ref) : course.passageById.has(ref); };
  list = list.filter((m) => exists(m.id));
  return {
    title: 'Mistakes drill', mode: 'study', drainLearning: true,
    steps: list.slice(0, size).map((m) => ({ t: 'ex' as const, ex: drillExercise(course, deck, m, prefs, rand) })),
  };
}
