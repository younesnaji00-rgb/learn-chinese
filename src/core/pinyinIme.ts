// A small pinyin input method over the course vocabulary: type "nihao", "ni3hao3" or "nh", pick 你好.
import type { Course } from './types';

export interface ImeEntry { h: string; num: string; bare: string; ini: string; level: number; wordId?: number }
export interface Candidate { h: string; consumed: number; entry: ImeEntry }

/** "dian4 hua4" -> { num: "dian4hua4", bare: "dianhua", ini: "dh" } (ü written as v). */
function keys(pn: string) {
  const syl = pn.toLowerCase().replace(/ü|u:/g, 'v').split(/\s+/).filter(Boolean);
  return { num: syl.join(''), bare: syl.map((s) => s.replace(/\d/g, '')).join(''), ini: syl.map((s) => (/^(zh|ch|sh)/.test(s) ? s.slice(0, 2) : s[0])).join('') };
}

/** What the learner typed, normalised: lower case, no spaces or apostrophes, ü as v, tone 0 as 5. */
export function normalizeInput(s: string): string {
  return s.toLowerCase().replace(/ü|u:/g, 'v').replace(/[\s'’]/g, '').replace(/0/g, '5');
}

export function buildIme(course: Course): ImeEntry[] {
  const out: ImeEntry[] = [];
  const seen = new Set<string>();
  for (const w of course.words) {
    for (const h of [w.h, ...(w.alt ?? [])]) {
      if ([...h].length !== w.pn.split(' ').length) continue;
      const k = keys(w.pn);
      const id = `${h}|${k.num}`;
      if (seen.has(id)) continue;
      seen.add(id);
      out.push({ h, ...k, level: w.l, wordId: w.id });
    }
  }
  // single characters with their own reading, so any sentence can be typed
  for (const [c, info] of Object.entries(course.chars)) {
    const k = keys(info.p);
    if (!seen.has(`${c}|${k.num}`)) { seen.add(`${c}|${k.num}`); out.push({ h: c, ...k, level: info.l }); }
  }
  return out;
}

/**
 * Does `input` (letters with optional tone digits) spell `num` exactly?
 * Tones the learner left out are fine; tones they typed must be right (5 = neutral).
 */
export function spells(input: string, num: string): boolean {
  let i = 0, j = 0;
  while (i < input.length && j < num.length) {
    const a = input[i], b = num[j];
    if (a === b) { i++; j++; continue; }
    if (/\d/.test(b) && !/\d/.test(a)) { j++; continue; } // tone not typed
    return false;
  }
  return i === input.length && /^\d*$/.test(num.slice(j));
}

/** Like `spells`, but `input` only needs to be the start of the word (still typing). */
function startsSpelling(input: string, e: ImeEntry): boolean {
  const bare = input.replace(/\d/g, '');
  if (!e.bare.startsWith(bare) || bare.length === e.bare.length) return false;
  return /\d/.test(input) ? spellsPrefix(input, e.num) : true;
}
function spellsPrefix(input: string, num: string): boolean {
  let i = 0, j = 0;
  while (i < input.length && j < num.length) {
    if (input[i] === num[j]) { i++; j++; } else if (/\d/.test(num[j]) && !/\d/.test(input[i])) j++; else return false;
  }
  return i === input.length;
}

/**
 * Candidates for the typed buffer, best first. Like a phone IME, a candidate may use only the
 * start of the buffer (`consumed` letters): picking it leaves the rest to be typed on.
 * `known` ranks words you've learned first; others still appear, so the choice stays a real one.
 */
export function candidates(ime: ImeEntry[], raw: string, known: (e: ImeEntry) => boolean = () => true, max = 24): Candidate[] {
  const input = normalizeInput(raw);
  if (!input) return [];
  const scored: [number, Candidate][] = [];
  const rank = (tier: number, e: ImeEntry) => tier * 1000 + (known(e) ? 0 : 400) + e.level * 10 + Math.min(9, [...e.h].length);
  const add = (tier: number, e: ImeEntry, consumed: number) => scored.push([rank(tier, e), { h: e.h, consumed, entry: e }]);
  for (const e of ime) {
    if (spells(input, e.num)) add(0, e, raw.length);
    else if (input.length >= 2 && !/\d/.test(input) && input === e.ini && e.ini.length >= 2) add(1, e, raw.length);
    else if (startsSpelling(input, e)) add(3, e, raw.length);
  }
  // words spelled by the start of the buffer, longest first ("woshi" -> 我是 … then 我)
  const rawNorm = [...raw].map((ch, idx) => [normalizeInput(ch), idx] as const);
  for (let cut = rawNorm.length - 1; cut >= 1; cut--) {
    const head = rawNorm.slice(0, cut).map(([c]) => c).join('');
    if (!head || /^\d/.test(head)) continue;
    // don't split in the middle of a tone: the next char must start a new syllable
    const nextCh = rawNorm[cut][0];
    if (/\d/.test(nextCh) || !nextCh) continue;
    for (const e of ime) if (spells(head, e.num)) add(2 + (rawNorm.length - cut) / 100, e, cut);
  }
  scored.sort((a, b) => a[0] - b[0]);
  const out: Candidate[] = [];
  const dup = new Set<string>();
  for (const [, c] of scored) {
    const k = `${c.h}|${c.consumed}`;
    if (dup.has(k)) continue;
    dup.add(k); out.push(c);
    if (out.length >= max) break;
  }
  return out;
}

/** Compare typed Chinese to the target, ignoring punctuation and spaces. */
export const stripPunct = (s: string) => s.replace(/[\s\p{P}\p{S}]/gu, '');
export function typedCorrect(typed: string, targets: string[]): boolean {
  const t = stripPunct(typed);
  return targets.some((x) => stripPunct(x) === t);
}
