// Turns cards into concrete exercises: which skill to practise this time, and the distractors.
import type { Course, Skill, Word } from './types';
import { parseCardId } from './types';
import type { CardState } from './srs';

export type Exercise =
  | { type: 'read'; cardId: string; word: Word; skill: 'reading' } // hanzi -> meaning (self-graded flip)
  | { type: 'meaning'; cardId: string; word: Word; options: Word[]; skill: 'reading' } // meaning -> pick hanzi
  | { type: 'listen'; cardId: string; word: Word; options: Word[]; skill: 'listening' } // audio -> pick hanzi
  | { type: 'tone'; cardId: string; word: Word; options: string[]; answer: string; skill: 'listening' } // audio -> tones
  | { type: 'speak'; cardId: string; word: Word; skill: 'speaking' } // read aloud, scored
  | { type: 'write'; cardId: string; char: string; skill: 'writing'; rounds: Round[] } // copybook writing
  | { type: 'grammar'; cardId: string; grammarId: string; drill: number; skill: 'grammar' }
  | { type: 'sentence-listen'; cardId: string; sentenceId: string; options: string[]; answer: string; skill: 'listening' }
  | { type: 'sentence-read'; cardId: string; sentenceId: string; word: Word; options: Word[]; skill: 'reading' }
  // exam-style passage: a dialogue you hear (listening) or a text you read (reading), then its questions
  | { type: 'passage'; cardId: string; passageId: string; skill: 'reading' | 'listening' }
  // type the word (or a sentence with it, as dictation) with the pinyin keyboard
  | { type: 'type'; cardId: string; word: Word; sentenceId?: string; skill: 'writing' };

export interface ExercisePrefs { speaking: boolean; listening: boolean; typing?: boolean }

/** Rotation of vocabulary exercises; each review of a word uses the next one that's enabled. */
const WORD_ROTATION: Exercise['type'][] = ['read', 'listen', 'speak', 'type', 'meaning', 'tone', 'speak', 'read', 'listen', 'type'];

const toneOf = (pn: string) => pn.split(' ').map((s) => s.slice(-1)).join('');

/** Copybook rounds: trace a faint model, then half the strokes shown, then a blank grid from memory. */
export type Round = 'trace' | 'half' | 'blank';
export function roundsFor(card: CardState | undefined): Round[] {
  if (!card || card.reps === 0) return ['trace', 'half', 'blank'];
  if (card.stability < 7) return ['half', 'blank'];
  return ['blank'];
}

export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; };
}
export function shuffle<T>(a: T[], rand = Math.random): T[] {
  const r = [...a];
  for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
}

/** Plausible wrong answers: learned words of similar length, sharing a character or a part of speech first. */
export function distractors(course: Course, word: Word, known: Set<number>, n = 3, rand = Math.random): Word[] {
  const pool = course.words.filter((w) => w.id !== word.id && w.h !== word.h && !w.m.some((m) => word.m.includes(m)));
  const learned = pool.filter((w) => known.has(w.id));
  const src = learned.length >= 12 ? learned : pool.filter((w) => w.l <= word.l);
  const score = (w: Word) =>
    ([...w.h].some((c) => word.h.includes(c)) ? 3 : 0) + (w.pos.some((p) => word.pos.includes(p)) ? 1 : 0) +
    (w.h.length === word.h.length ? 2 : 0) + rand() * 2.5;
  return src.map((w) => [score(w), w] as const).sort((a, b) => b[0] - a[0]).slice(0, n).map(([, w]) => w);
}

export function toneOptions(word: Word, rand = Math.random): { options: string[]; answer: string } {
  const answer = toneOf(word.pn);
  const opts = new Set([answer]);
  const digits = ['1', '2', '3', '4'];
  let guard = 0;
  while (opts.size < 4 && guard++ < 50) {
    const arr = [...answer];
    const i = Math.floor(rand() * arr.length);
    arr[i] = digits[Math.floor(rand() * 4)];
    opts.add(arr.join(''));
  }
  return { options: shuffle([...opts], rand), answer };
}

export function exerciseFor(course: Course, id: string, card: CardState | undefined, known: Set<number>, prefs: ExercisePrefs, rand = Math.random, force?: Exercise['type']): Exercise {
  const { kind, ref } = parseCardId(id);
  if (kind === 'c') return { type: 'write', cardId: id, char: ref, skill: 'writing', rounds: roundsFor(card) };
  if (kind === 'p') return passageExercise(course, ref, prefs);
  if (kind === 'g') {
    const g = course.grammarById.get(ref)!;
    return { type: 'grammar', cardId: id, grammarId: ref, drill: (card?.turn ?? 0) % g.drills.length, skill: 'grammar' };
  }
  const word = course.byId.get(+ref)!;
  const syllables = word.pn.split(' ').length;
  const allowed = WORD_ROTATION.filter((t) =>
    (t !== 'speak' || prefs.speaking) && (t !== 'type' || prefs.typing !== false) && (t !== 'listen' && t !== 'tone' || prefs.listening) && (t !== 'tone' || syllables <= 3));
  // brand-new cards are always shown as a plain "read" card first
  const type = force ?? (!card || card.reps === 0 ? 'read' : allowed[card.turn % allowed.length]);
  switch (type) {
    case 'listen': return { type, cardId: id, word, options: shuffle([word, ...distractors(course, word, known, 3, rand)], rand), skill: 'listening' };
    case 'meaning': return { type, cardId: id, word, options: shuffle([word, ...distractors(course, word, known, 3, rand)], rand), skill: 'reading' };
    case 'tone': return { type, cardId: id, word, ...toneOptions(word, rand), skill: 'listening' };
    case 'speak': return { type, cardId: id, word, skill: 'speaking' };
    case 'type': return { type, cardId: id, word, skill: 'writing' };
    default: return { type: 'read', cardId: id, word, skill: 'reading' };
  }
}

export const SKILL_OF: Record<Exercise['type'], Skill> = {
  read: 'reading', meaning: 'reading', listen: 'listening', tone: 'listening', speak: 'speaking', write: 'writing',
  grammar: 'grammar', 'sentence-listen': 'listening', 'sentence-read': 'reading', passage: 'reading', type: 'writing',
};

/** Dialogues are listening practice (read as text when listening is turned off); texts are reading. */
export function passageExercise(course: Course, passageId: string, prefs: ExercisePrefs): Extract<Exercise, { type: 'passage' }> {
  const p = course.passageById.get(passageId)!;
  return { type: 'passage', cardId: `p:${passageId}`, passageId, skill: p.type === 'dialogue' && prefs.listening ? 'listening' : 'reading' };
}
