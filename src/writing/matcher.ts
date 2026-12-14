// Does a drawn stroke match the expected stroke? Works in data coordinates (1024 box).
import { resample, dist, length, type Pt, type CharData } from './geometry';

export type StrokeVerdict = 'ok' | 'wrong-shape' | 'wrong-direction' | 'wrong-order';

const N = 24;

function avgDist(a: Pt[], b: Pt[]) { let s = 0; for (let i = 0; i < a.length; i++) s += dist(a[i], b[i]); return s / a.length; }

/** How far the user's stroke is from a median, following the same direction. Lower is better. */
export function strokeDistance(user: Pt[], median: Pt[]) {
  const u = resample(user, N), m = resample(median, N);
  // overall direction: start→end of each, as a cosine (1 = same way, -1 = opposite)
  const du: Pt = [u[N - 1][0] - u[0][0], u[N - 1][1] - u[0][1]], dm: Pt = [m[N - 1][0] - m[0][0], m[N - 1][1] - m[0][1]];
  const nu = Math.hypot(...du), nm = Math.hypot(...dm);
  const cos = nu < 40 || nm < 40 ? 1 : (du[0] * dm[0] + du[1] * dm[1]) / (nu * nm);
  // length of the resampled line, so hand jitter doesn't inflate it
  return { avg: avgDist(u, m), start: dist(u[0], m[0]), end: dist(u[N - 1], m[N - 1]), lenRatio: (length(u) + 1) / (length(m) + 1), cos };
}

function fits(user: Pt[], median: Pt[], leniency: number) {
  const d = strokeDistance(user, median);
  const ml = length(median);
  // short strokes (dots) are judged more loosely on length, but must land in place
  const minRatio = ml < 140 ? 0.15 : 0.4, maxRatio = ml < 140 ? 4 : 2.2;
  return d.cos > 0.2 && d.avg <= 120 * leniency && d.start <= 190 * leniency && d.end <= 210 * leniency && d.lenRatio >= minRatio && d.lenRatio <= maxRatio;
}

/**
 * Check a stroke against the expected one.
 * `leniency` > 1 loosens the thresholds (small phone pads, early copybook rounds).
 */
export function matchStroke(user: Pt[], data: CharData, expected: number, leniency = 1): StrokeVerdict {
  if (user.length < 2) user = [user[0], [user[0][0] + 1, user[0][1]]];
  const median = data.medians[expected];
  if (fits(user, median, leniency)) return 'ok';
  if (fits(user, [...median].reverse(), leniency)) return 'wrong-direction';
  for (let k = expected + 1; k < data.medians.length; k++) if (fits(user, data.medians[k], leniency * 0.9)) return 'wrong-order';
  return 'wrong-shape';
}
