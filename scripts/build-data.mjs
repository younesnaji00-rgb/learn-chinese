// Builds public/data/*.json and public/strokes/*.json from npm sources.
// Sources: hsk3.1-syllabus (2025 HSK exam syllabus), @leonsilicon/hsk3.1 (chars),
// cc-cedict (English meanings), hsk-sentences-audio (examples), hanzi-writer-data (strokes).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import { toNumbered, normPy } from './pinyin-util.mjs';

const require = createRequire(import.meta.url);
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const nm = (p) => path.join(root, 'node_modules', p);
const readJSON = (p) => JSON.parse(fs.readFileSync(p, 'utf8'));

const LEVELS = ['1', '2', '3', '4', '5'];
const EXPECT_WORDS = { 1: 300, 2: 200, 3: 500, 4: 1000, 5: 1600 };
const EXPECT_CHARS = { 1: 246, 2: 125, 3: 284, 4: 441, 5: 431 };
const LESSONS_PER_LEVEL = { 1: 24, 2: 18, 3: 42, 4: 84, 5: 120 }; // 6 lessons/week: 4,3,7,14,20 weeks

// ---------- syllabus ----------
const vocab = readJSON(nm('hsk3.1-syllabus/vocabulary.json'));
const words = [];
for (const e of vocab) {
  const rows = Array.isArray(e[0]) ? e : [e];
  const lowest = rows[0];
  const [seq, level, hanzi, pinyin] = lowest;
  if (!LEVELS.includes(level)) continue;
  const pos = [...new Set(rows.filter((r) => LEVELS.includes(r[1])).flatMap((r) => r[4]))];
  const forms = Array.isArray(hanzi) ? hanzi : [hanzi];
  words.push({ id: seq, l: +level, h: forms[forms.length - 1], alt: forms.length > 1 ? forms.slice(0, -1) : undefined, p: pinyin, pos });
}
for (const l of LEVELS) {
  const n = words.filter((w) => w.l === +l).length;
  if (n !== EXPECT_WORDS[l]) throw new Error(`HSK${l}: expected ${EXPECT_WORDS[l]} words, got ${n}`);
}

// ---------- characters ----------
const charLevels = {};
for (const l of LEVELS) {
  const list = readJSON(nm(`@leonsilicon/hsk3.1/HSK3.1_chars_level${l}.json`));
  if (list.length !== EXPECT_CHARS[l]) throw new Error(`HSK${l}: expected ${EXPECT_CHARS[l]} chars, got ${list.length}`);
  charLevels[l] = list;
}

// ---------- dictionary ----------
const dict = readJSON(nm('cc-cedict/data/dictionary.json'));
const bySimp = new Map();
for (const [, simp, py, defs] of dict.all) {
  const list = (Array.isArray(defs) ? defs : [defs]).filter(
    (d) => typeof d === 'string' && !/^(old |archaic |)variant of|^surname |^see [^ ]+\[|^used in /.test(d),
  );
  if (!list.length) continue;
  if (!bySimp.has(simp)) bySimp.set(simp, []);
  bySimp.get(simp).push({ py, defs: list });
}
const cleanDef = (d) => d.replace(/\|[^\[\s]+(?=\[)/g, '').replace(/\[([a-z]+\d ?)+\]/gi, '').replace(/\s+/g, ' ').trim();
function meaningsFor(hanzi, pinyin) {
  const entries = bySimp.get(hanzi) || [];
  if (!entries.length) return null;
  const targets = pinyin.split('/').map((p) => normPy(toNumbered(p, [...hanzi].length)));
  const score = (e) => {
    const n = normPy(e.py);
    if (targets.includes(n)) return e.py[0] === e.py[0].toLowerCase() ? 3 : 2;
    if (targets.some((t) => t.replace(/\d/g, '') === n.replace(/\d/g, ''))) return 1;
    return 0;
  };
  const ranked = entries.map((e) => [score(e), e]).sort((a, b) => b[0] - a[0]);
  const best = ranked.filter(([s]) => s === ranked[0][0] && s > 0).map(([, e]) => e);
  const pool = best.length ? best : [ranked[0][1]];
  const out = [];
  for (const e of pool) for (const d of e.defs) { const c = cleanDef(d); if (c && !out.includes(c)) out.push(c); }
  return out.slice(0, 4);
}

// ---------- sentences ----------
const sentences = readJSON(nm('hsk-sentences-audio/data/sentences.json'));
const freq = new Map();
const sentByWord = new Map();
for (const s of sentences) {
  const lvl = s.exam_vocab_level_2025;
  for (const t of s.tokens || []) {
    freq.set(t.word, (freq.get(t.word) || 0) + 1);
    if (lvl && lvl <= 5) {
      if (!sentByWord.has(t.word)) sentByWord.set(t.word, []);
      sentByWord.get(t.word).push(s);
    }
  }
}

// sentences written for this app, for words the corpus has none for (checked by scripts/check-sentences.mjs)
const extra = new Map();
for (const f of ['part1', 'part2']) {
  const file = path.join(root, `src/content/sentences/${f}.json`);
  if (!fs.existsSync(file)) continue;
  for (const [i, x] of readJSON(file).entries()) {
    if (!extra.has(x.w)) extra.set(x.w, []);
    extra.get(x.w).push({ id: `x${x.w}-${extra.get(x.w).length}`, chinese: x.zh, pinyin: x.py, translation: { en: x.en }, exam_vocab_level_2025: null, own: true, i });
  }
}
// a few CC-CEDICT first senses that are wrong for the syllabus word
const MEANING_FIX = { 后: ['after; later; behind; back'], 酒店: ['hotel; restaurant'] };

let missing = 0;
const usedSent = new Map();
for (const w of words) {
  let m = meaningsFor(w.h, w.p);
  if (!m && w.alt) m = meaningsFor(w.alt[0], w.p);
  if (!m) {
    // compose from characters
    m = [[...w.h].map((c) => (meaningsFor(c, '') || ['?'])[0].split(';')[0]).join(' + ')];
    missing++;
  }
  w.m = MEANING_FIX[w.h] ?? m;
  w.pn = toNumbered(w.p.split('/')[0], [...w.h].length);
  const cands = (sentByWord.get(w.h) || [])
    .filter((s) => s.exam_vocab_level_2025 <= w.l && s.chinese.length <= 24)
    .sort((a, b) => a.exam_vocab_level_2025 - b.exam_vocab_level_2025 || a.chinese.length - b.chinese.length);
  const picks = cands.slice(0, 2);
  // fallback: allow one level above for advanced words with no sentences
  if (!picks.length) picks.push(...(sentByWord.get(w.h) || []).filter((s) => s.exam_vocab_level_2025 <= Math.min(5, w.l + 1)).slice(0, 1));
  if (!picks.length && extra.has(w.id)) picks.push(...extra.get(w.id).map((x) => ({ ...x, exam_vocab_level_2025: w.l })));
  w.s = picks.map((s) => s.id);
  for (const s of picks) usedSent.set(s.id, s);
  w.f = freq.get(w.h) || 0;
}

// ---------- lesson ordering ----------
// Within a level: most frequent words first, so early lessons are the most useful.
const lessons = [];
const seenChars = new Set();
const charInfo = {};
const charMeaning = (c) => {
  const e = (bySimp.get(c) || []).find((x) => x.py[0] === x.py[0].toLowerCase()) || (bySimp.get(c) || [])[0];
  return e ? { p: e.py, m: cleanDef(e.defs[0]) } : { p: '', m: '' };
};
for (const l of LEVELS) {
  const lw = words.filter((w) => w.l === +l).sort((a, b) => b.f - a.f || a.id - b.id);
  const n = LESSONS_PER_LEVEL[l];
  const official = new Set(charLevels[l]);
  for (let i = 0; i < n; i++) {
    const a = Math.round((i * lw.length) / n), b = Math.round(((i + 1) * lw.length) / n);
    const ws = lw.slice(a, b);
    const chars = [];
    for (const w of ws) for (const c of w.h) {
      if (/[\u4e00-\u9fff]/.test(c) && !seenChars.has(c)) { seenChars.add(c); chars.push(c); }
    }
    lessons.push({ n: lessons.length + 1, l: +l, w: ws.map((w) => w.id), c: chars });
  }
  // Official characters of this level not yet introduced go into the level's lessons, spread evenly.
  const leftover = charLevels[l].filter((c) => !seenChars.has(c));
  const levelLessons = lessons.filter((x) => x.l === +l);
  leftover.forEach((c, i) => { seenChars.add(c); levelLessons[i % levelLessons.length].c.push(c); });
  void official;
}
for (const les of lessons) for (const c of les.c) {
  const lv = LEVELS.find((l) => charLevels[l].includes(c));
  charInfo[c] = { ...charMeaning(c), l: lv ? +lv : les.l, o: !!lv };
}

// ---------- strokes ----------
const strokesDir = path.join(root, 'public/strokes');
fs.mkdirSync(strokesDir, { recursive: true });
const allChars = new Set(Object.keys(charInfo));
for (const w of words) for (const c of w.h) if (/[\u4e00-\u9fff]/.test(c)) allChars.add(c);
for (const s of usedSent.values()) for (const c of s.chinese) if (/[\u4e00-\u9fff]/.test(c)) allChars.add(c);
let noStroke = [];
for (const c of allChars) {
  const src = nm(`hanzi-writer-data/${c}.json`);
  if (fs.existsSync(src)) fs.copyFileSync(src, path.join(strokesDir, `${c}.json`));
  else noStroke.push(c);
}
fs.copyFileSync(nm('hanzi-writer-data/ARPHICPL.TXT'), path.join(root, 'public/strokes/LICENSE-ARPHICPL.txt'));

// ---------- write ----------
const out = path.join(root, 'public/data');
fs.mkdirSync(out, { recursive: true });
const wordOut = words.map(({ f, ...w }) => w);
fs.writeFileSync(path.join(out, 'words.json'), JSON.stringify(wordOut));
fs.writeFileSync(path.join(out, 'lessons.json'), JSON.stringify(lessons));
fs.writeFileSync(path.join(out, 'chars.json'), JSON.stringify(charInfo));
const sentOut = {};
for (const s of usedSent.values()) sentOut[s.id] = { zh: s.chinese, py: s.pinyin, en: s.translation?.en || '', a: s.audio?.normal, as: s.audio?.slow, l: s.exam_vocab_level_2025 };
fs.writeFileSync(path.join(out, 'sentences.json'), JSON.stringify(sentOut));
fs.writeFileSync(path.join(out, 'meta.json'), JSON.stringify({
  built: new Date().toISOString(), syllabus: 'HSK exam syllabus 2025 (新版HSK考试大纲)',
  words: Object.fromEntries(LEVELS.map((l) => [l, EXPECT_WORDS[l]])), chars: Object.fromEntries(LEVELS.map((l) => [l, EXPECT_CHARS[l]])),
  lessons: lessons.length, sentences: usedSent.size,
}));

const noSent = words.filter((w) => !w.s.length).length;
console.log(`words ${words.length}, lessons ${lessons.length}, chars ${Object.keys(charInfo).length}, sentences ${usedSent.size}, stroke files ${allChars.size - noStroke.length}`);
console.log(`no dictionary match (composed): ${missing}; words without example: ${noSent}; chars without stroke data: ${noStroke.join('') || 'none'}`);
