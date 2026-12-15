// Merge two copies of one learner's progress (e.g. phone and tablet). Safe to repeat: merging the
// result again with either side changes nothing.
import type { AppState, DayLog } from './store';
import type { CardState, Deck } from './srs';
import type { TestResult } from './testBuilder';

const stamp = (c: CardState) => Math.max(c.last_review ?? 0, c.added ?? 0);

function mergeCard(a: CardState, b: CardState): CardState {
  const newer = stamp(a) > stamp(b) || (stamp(a) === stamp(b) && a.reps >= b.reps) ? a : b;
  const skills: CardState['skills'] = { ...(a.skills ?? {}) };
  for (const [k, v] of Object.entries(b.skills ?? {})) skills[k as keyof typeof skills] = Math.max(skills[k as keyof typeof skills] ?? 0, v ?? 0);
  const missBy: CardState['missBy'] = { ...(a.missBy ?? {}) };
  for (const [k, v] of Object.entries(b.missBy ?? {})) missBy[k as keyof typeof missBy] = Math.max(missBy[k as keyof typeof missBy] ?? 0, v ?? 0);
  const lastMiss = Math.max(a.lastMiss ?? 0, b.lastMiss ?? 0) || undefined;
  const cleared = Math.max(a.cleared ?? 0, b.cleared ?? 0) || undefined;
  return {
    ...newer, turn: Math.max(a.turn ?? 0, b.turn ?? 0), added: Math.min(a.added, b.added), skills,
    misses: Math.max(a.misses ?? 0, b.misses ?? 0), missBy, lastMiss, cleared,
  };
}

export function mergeDecks(a: Deck, b: Deck): Deck {
  const out: Deck = { ...a };
  for (const [id, cb] of Object.entries(b)) out[id] = out[id] ? mergeCard(out[id], cb) : cb;
  return out;
}

const testKey = (t: TestResult) => `${t.kind}|${t.date}`;

export function mergeStates(local: AppState, remote: AppState): AppState {
  const tests = new Map<string, TestResult>();
  for (const t of [...remote.tests, ...local.tests]) tests.set(testKey(t), t);
  const log: Record<string, DayLog> = { ...remote.log };
  for (const [d, l] of Object.entries(local.log)) {
    const r = log[d];
    log[d] = r ? { reviews: Math.max(r.reviews, l.reviews), correct: Math.max(r.correct, l.correct), learned: Math.max(r.learned, l.learned), minutes: Math.max(r.minutes, l.minutes) } : l;
  }
  const streak = local.streak.last > remote.streak.last ? local.streak : remote.streak.last > local.streak.last ? remote.streak : (local.streak.count >= remote.streak.count ? local.streak : remote.streak);
  return {
    ...local,
    // settings stay per device, except the course start date (the earliest wins)
    settings: {
      ...local.settings, startDate: local.settings.startDate < remote.settings.startDate ? local.settings.startDate : remote.settings.startDate,
      // exam dates belong to the learner: a date set on either device is kept (this device wins a clash)
      exams: { ...(remote.settings.exams ?? {}), ...Object.fromEntries(Object.entries(local.settings.exams ?? {}).filter(([, v]) => v)) },
      examFrom: { ...(remote.settings.examFrom ?? {}), ...Object.fromEntries(Object.entries(local.settings.examFrom ?? {}).filter(([, v]) => v)) },
    },
    deck: mergeDecks(local.deck, remote.deck),
    lessonsDone: Math.max(local.lessonsDone, remote.lessonsDone),
    tests: [...tests.values()].sort((x, y) => x.date - y.date),
    log, streak,
  };
}

/** Cheap fingerprint to tell whether a merge changed anything. */
export function fingerprint(s: AppState): string {
  let h = 0;
  const str = JSON.stringify([s.lessonsDone, s.tests.length, Object.keys(s.log).length, Object.entries(s.deck).map(([k, c]) => `${k}${c.last_review ?? 0}${c.reps}${c.turn}`).join()]);
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) | 0;
  return String(h);
}
