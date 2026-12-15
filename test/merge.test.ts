import { describe, it, expect } from 'vitest';
import { mergeStates, fingerprint } from '../src/core/merge';
import { defaultState, type AppState } from '../src/core/store';
import { introduce, review, Rating } from '../src/core/srs';

const T0 = Date.UTC(2026, 11, 14, 8), H = 3_600_000;
function device(f: (s: AppState) => AppState) { return f(defaultState(new Date(T0))); }

describe('merge progress between devices', () => {
  const phone = device((s) => {
    let deck = introduce({}, ['w:1', 'w:2'], T0);
    deck = review(deck, 'w:1', Rating.Good, T0 + H, 'reading');
    return { ...s, deck, lessonsDone: 2, log: { '2026-12-14': { reviews: 5, correct: 4, learned: 2, minutes: 10 } }, tests: [{ kind: 'practice', week: 1, date: T0 + 2 * H, bySkill: {}, score: 80, missed: [] }] };
  });
  const tablet = device((s) => {
    let deck = introduce({}, ['w:1', 'w:3'], T0);
    deck = review(deck, 'w:1', Rating.Again, T0 + 3 * H, 'listening');
    return { ...s, deck, lessonsDone: 1, log: { '2026-12-14': { reviews: 3, correct: 1, learned: 1, minutes: 20 } }, tests: [{ kind: 'weekly', week: 1, date: T0 + 4 * H, bySkill: {}, score: 70, missed: [] }] };
  });
  const m = mergeStates(phone, tablet);
  it('keeps every card, the newest review wins, skill credit is kept', () => {
    expect(Object.keys(m.deck).sort()).toEqual(['w:1', 'w:2', 'w:3']);
    expect(m.deck['w:1'].last_review).toBe(T0 + 3 * H);
    expect(m.deck['w:1'].skills?.reading).toBe(1);
    expect(m.deck['w:1'].misses).toBe(1);
  });
  it('keeps the furthest lesson and all tests', () => {
    expect(m.lessonsDone).toBe(2);
    expect(m.tests.map((t) => t.kind)).toEqual(['practice', 'weekly']);
  });
  it('is stable when repeated', () => {
    expect(fingerprint(mergeStates(m, tablet))).toBe(fingerprint(m));
    expect(fingerprint(mergeStates(phone, m))).toBe(fingerprint(m));
    expect(mergeStates(m, m).tests.length).toBe(2);
  });
});
