// Grammar drills as sentence-building puzzles: build the whole sentence tile by tile from the English.
import type { Course, GrammarPoint } from './types';
import { rng, shuffle } from './exercises';

export interface Puzzle {
  en: string;
  /** the solution as tiles, in order */
  tiles: string[];
  /** every accepted answer, as joined text */
  answers: string[];
  /** extra tiles that don't belong in the sentence */
  distractors: string[];
  /** punctuation shown fixed after the last tile */
  end: string;
}

const PUNCT = /[，。？！、；：,.?!;:…“”"'（）()]/;
const END = /[。？！?!.…]+$/;

const vocabCache = new Map<number, { set: Set<string>; max: number }>();
function vocab(course: Course, level: number) {
  let v = vocabCache.get(level);
  if (!v) {
    const set = new Set<string>();
    let max = 1;
    for (const w of course.words) if (w.l <= level) { set.add(w.h); max = Math.max(max, w.h.length); }
    v = { set, max };
    vocabCache.set(level, v);
  }
  return v;
}

/** Split a sentence into word tiles: greedy longest match against the words known by `level`. */
export function segment(text: string, level: number, course: Course): string[] {
  const { set, max } = vocab(course, level);
  const out: string[] = [];
  let i = 0;
  while (i < text.length) {
    const ch = text[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (PUNCT.test(ch)) { out.push(ch); i++; continue; }
    let len = Math.min(max, text.length - i);
    for (; len > 1; len--) {
      const s = text.slice(i, i + len);
      if (!PUNCT.test(s) && set.has(s)) break;
    }
    out.push(text.slice(i, i + len));
    i += len;
  }
  return out;
}

const norm = (s: string) => s.replace(/\s+/g, '');

export function buildPuzzle(g: GrammarPoint, drillIndex: number, course: Course): Puzzle {
  const d = g.drills[drillIndex % g.drills.length];
  if (d.type === 'fill') {
    const full = d.zh.replace('___', d.answer);
    const end = full.match(END)?.[0] ?? '';
    const body = end ? full.slice(0, -end.length) : full;
    const tiles = segment(body, g.level, course);
    // the answer stays one tile, even if it's several words (e.g. 一点儿)
    const merged = mergeAnswer(tiles, d.answer);
    const distractors = d.options.filter((o) => o !== d.answer && !merged.includes(o) && !body.includes(o)).slice(0, 3);
    return { en: d.en, tiles: merged, answers: [norm(body)], distractors, end };
  }
  const tiles = d.tokens.filter((t) => !END.test(t) || t.length > 1);
  const answers = [d.tokens, ...(d.accept ?? [])].map((a) => norm(a.join('').replace(END, '')));
  // borrow wrong options from this point's fill drills, else from other points of the same level
  const pool: string[] = [];
  for (const x of g.drills) if (x.type === 'fill') pool.push(...x.options.filter((o) => o !== x.answer));
  if (pool.length < 2) for (const p of course.grammar) if (p.level === g.level && p.id !== g.id) for (const x of p.drills) if (x.type === 'fill') pool.push(x.answer);
  const joined = tiles.join('');
  const r = rng(hash(g.id) + drillIndex);
  const distractors = [...new Set(shuffle(pool, r))].filter((o) => !joined.includes(o) && o.length <= 3).slice(0, 2);
  return { en: d.en, tiles, answers, distractors, end: '' };
}

function mergeAnswer(tiles: string[], answer: string): string[] {
  if (tiles.includes(answer)) return tiles;
  for (let a = 0; a < tiles.length; a++) {
    let s = '';
    for (let b = a; b < tiles.length; b++) {
      s += tiles[b];
      if (s === answer) return [...tiles.slice(0, a), answer, ...tiles.slice(b + 1)];
      if (!answer.startsWith(s)) break;
    }
  }
  return tiles;
}

function hash(s: string) { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h); }

export function isCorrect(p: Puzzle, placed: string[]) { return p.answers.includes(norm(placed.join(''))); }

/** Shuffle the bank (solution + distractors), never handing back the solution already in order. */
export function bankOf(p: Puzzle, seed = Math.random() * 1e9): string[] {
  const r = rng(Math.floor(seed));
  const all = [...p.tiles, ...p.distractors];
  let s = shuffle(all, r);
  for (let k = 0; k < 8 && s.slice(0, p.tiles.length).join('') === p.tiles.join(''); k++) s = shuffle(all, r);
  return s;
}
