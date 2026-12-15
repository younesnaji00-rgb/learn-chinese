// Spaced repetition on top of FSRS (ts-fsrs). One FSRS memory state per card;
// vocabulary cards rotate through exercise types, so one memory covers all skills of a word.
import type { Skill } from './types';
import { createEmptyCard, fsrs, generatorParameters, Rating, State, type Card, type Grade } from 'ts-fsrs';

export { Rating };
export type { Grade };

export interface CardState {
  due: number; stability: number; difficulty: number; elapsed_days: number; scheduled_days: number;
  learning_steps: number; reps: number; lapses: number; state: State; last_review?: number;
  /** when the card was first introduced (ms) */
  added: number;
  /** exercise rotation counter */
  turn: number;
  /** correct answers per skill: drives the completion bars */
  skills?: Partial<Record<Skill, number>>;
  /** wrong answers, for the mistakes notebook */
  misses?: number;
  lastMiss?: number;
  missBy?: Partial<Record<Skill, number>>;
  /** right answers in a row since the last miss */
  streak?: number;
  /** when the card left the mistakes notebook (2 right in a row after a miss) */
  cleared?: number;
}

/** Bookkeeping after a right answer: two in a row after a miss clears it from the mistakes notebook. */
function afterRight(c: CardState, now: number): Pick<CardState, 'streak' | 'cleared'> {
  const streak = (c.streak ?? 0) + 1;
  const open = !!c.lastMiss && c.lastMiss > (c.cleared ?? 0);
  return { streak, cleared: open && streak >= 2 ? now : c.cleared };
}

export type Deck = Record<string, CardState>;

let retention = 0.9;
let scheduler = fsrs(generatorParameters({ request_retention: retention, enable_fuzz: true, enable_short_term: true, maximum_interval: 365 }));
export function setRetention(r: number) {
  retention = r;
  scheduler = fsrs(generatorParameters({ request_retention: r, enable_fuzz: true, enable_short_term: true, maximum_interval: 365 }));
}

const toCard = (c: CardState): Card => ({
  due: new Date(c.due), stability: c.stability, difficulty: c.difficulty, elapsed_days: c.elapsed_days,
  scheduled_days: c.scheduled_days, learning_steps: c.learning_steps, reps: c.reps, lapses: c.lapses, state: c.state,
  last_review: c.last_review ? new Date(c.last_review) : undefined,
} as Card);
const fromCard = (c: Card, prev: Pick<CardState, 'added' | 'turn' | 'skills'>): CardState => ({
  due: +c.due, stability: c.stability, difficulty: c.difficulty, elapsed_days: c.elapsed_days, scheduled_days: c.scheduled_days,
  learning_steps: (c as Card & { learning_steps: number }).learning_steps ?? 0, reps: c.reps, lapses: c.lapses, state: c.state,
  last_review: c.last_review ? +c.last_review : undefined, added: prev.added, turn: prev.turn, skills: prev.skills,
});

/** Add new cards to the deck, due immediately. Existing cards are left untouched. */
export function introduce(deck: Deck, ids: string[], now: number): Deck {
  const next = { ...deck };
  for (const id of ids) if (!next[id]) next[id] = fromCard(createEmptyCard(new Date(now)), { added: now, turn: 0 });
  return next;
}

/** Record an answer. `skill` (when given) counts toward that skill's completion if the answer passed. */
export function review(deck: Deck, id: string, grade: Grade, now: number, skill?: Skill): Deck {
  const c = deck[id];
  if (!c) return deck;
  const rec = scheduler.next(toCard(c), new Date(now), grade);
  const skills = skill && grade >= Rating.Hard ? { ...c.skills, [skill]: (c.skills?.[skill] ?? 0) + 1 } : c.skills;
  const next = fromCard(rec.card, { added: c.added, turn: c.turn + 1, skills });
  if (grade === Rating.Again) {
    next.misses = (c.misses ?? 0) + 1; next.lastMiss = now;
    next.missBy = skill ? { ...c.missBy, [skill]: (c.missBy?.[skill] ?? 0) + 1 } : c.missBy;
    next.streak = 0; next.cleared = c.cleared;
  } else { next.misses = c.misses; next.lastMiss = c.lastMiss; next.missBy = c.missBy; Object.assign(next, afterRight(c, now)); }
  return { ...deck, [id]: next };
}

/** Credit a skill without touching the schedule (e.g. a correct answer in a practice test). */
export function creditSkill(deck: Deck, id: string, skill: Skill, now = Date.now()): Deck {
  const c = deck[id];
  if (!c) return deck;
  return { ...deck, [id]: { ...c, skills: { ...c.skills, [skill]: (c.skills?.[skill] ?? 0) + 1 }, ...afterRight(c, now) } };
}

/** Preview of next intervals per grade, for button labels ("10m", "3d"). */
export function previewIntervals(c: CardState, now: number): Record<Grade, number> {
  const p = scheduler.repeat(toCard(c), new Date(now));
  return {
    [Rating.Again]: +p[Rating.Again].card.due - now, [Rating.Hard]: +p[Rating.Hard].card.due - now,
    [Rating.Good]: +p[Rating.Good].card.due - now, [Rating.Easy]: +p[Rating.Easy].card.due - now,
  } as Record<Grade, number>;
}

/** Cards due by `until`, most overdue first, learning cards before reviews. */
export function dueCards(deck: Deck, until: number): string[] {
  return Object.entries(deck)
    // passages are tracked for progress, not reviewed as flashcards
    .filter(([id, c]) => c.due <= until && id[0] !== 'p')
    .sort(([, a], [, b]) => (a.state === State.Review ? 1 : 0) - (b.state === State.Review ? 1 : 0) || a.due - b.due)
    .map(([id]) => id);
}

/** Probability you still remember a card now (FSRS forgetting curve). */
export function retrievability(c: CardState, now: number): number {
  if (c.state === State.New || !c.last_review) return 0;
  return scheduler.get_retrievability(toCard(c), new Date(now), false) as number;
}

/** Weakest learned cards: lowest retrievability, then most lapses. */
export function weakCards(deck: Deck, now: number, n: number, filter: (id: string) => boolean = () => true): string[] {
  return Object.entries(deck)
    .filter(([id, c]) => c.state !== State.New && id[0] !== 'p' && filter(id))
    .map(([id, c]) => [id, retrievability(c, now) - c.lapses * 0.05] as const)
    .sort((a, b) => a[1] - b[1])
    .slice(0, n)
    .map(([id]) => id);
}

/** A test miss: count it as a lapse and bring the card back for review today. */
export function markFailed(deck: Deck, id: string, now: number, skill?: Skill): Deck {
  if (!deck[id]) return deck;
  return review(deck, id, Rating.Again, now, skill);
}

export function formatInterval(ms: number): string {
  const m = ms / 60_000;
  if (m < 60) return `${Math.max(1, Math.round(m))}m`;
  const h = m / 60;
  if (h < 24) return `${Math.round(h)}h`;
  const d = h / 24;
  if (d < 31) return `${Math.round(d)}d`;
  const mo = d / 30;
  return mo < 12 ? `${Math.round(mo)}mo` : `${(d / 365).toFixed(1)}y`;
}

export { State };
