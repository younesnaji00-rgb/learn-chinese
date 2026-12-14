import { describe, it, expect } from 'vitest';
import { introduce, review, dueCards, Rating, markFailed, State } from '../src/core/srs';

const T0 = Date.UTC(2026, 11, 14, 8);
const H = 3_600_000, D = 24 * H;

describe('srs', () => {
  it('introduced cards are due now and graduate with Good', () => {
    let deck = introduce({}, ['w:1', 'w:2'], T0);
    expect(dueCards(deck, T0)).toEqual(['w:1', 'w:2']);
    deck = review(deck, 'w:1', Rating.Good, T0);
    deck = review(deck, 'w:1', Rating.Good, deck['w:1'].due);
    expect(deck['w:1'].state).toBe(State.Review);
    expect(deck['w:1'].due - T0).toBeGreaterThan(D);
    expect(deck['w:1'].turn).toBe(2);
  });
  it('Easy schedules further out than Hard', () => {
    const d = introduce({}, ['a'], T0);
    expect(review(d, 'a', Rating.Easy, T0).a.due).toBeGreaterThan(review(d, 'a', Rating.Hard, T0).a.due);
  });
  it('test misses bring a card back today', () => {
    let deck = introduce({}, ['x'], T0);
    deck = review(deck, 'x', Rating.Easy, T0);
    deck = markFailed(deck, 'x', T0 + 10 * D);
    expect(deck.x.lapses).toBe(1);
    expect(deck.x.due - (T0 + 10 * D)).toBeLessThan(H);
  });
  it('introduce keeps existing progress', () => {
    let deck = review(introduce({}, ['x'], T0), 'x', Rating.Easy, T0);
    expect(introduce(deck, ['x'], T0 + D).x.reps).toBe(1);
  });
});
