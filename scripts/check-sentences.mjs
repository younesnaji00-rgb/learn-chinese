// Validates src/content/sentences/<file>.json example sentences for words that had none.
// Each entry: { w: wordId, h: hanzi, zh, py, en }. The sentence must contain the word and only use
// characters taught at or below the word's level.  Usage: node scripts/check-sentences.mjs part1
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = path.join(root, `src/content/sentences/${process.argv[2]}.json`);
const chars = JSON.parse(fs.readFileSync(path.join(root, 'public/data/chars.json'), 'utf8'));
const words = JSON.parse(fs.readFileSync(path.join(root, 'public/data/words.json'), 'utf8'));
const byId = new Map(words.map((w) => [w.id, w]));
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const errs = [];
const count = new Map();
data.forEach((s, i) => {
  const at = `[${i}] w${s.w} ${s.h}`;
  const w = byId.get(s.w);
  if (!w) { errs.push(`${at}: unknown word id`); return; }
  if (w.h !== s.h) errs.push(`${at}: h must be ${w.h}`);
  for (const k of ['zh', 'py', 'en']) if (!s[k]?.trim()) errs.push(`${at}: missing ${k}`);
  const forms = [w.h, ...(w.alt ?? []), ...w.h.split(/[|｜（(]/)].filter(Boolean);
  if (!forms.some((f) => s.zh?.includes(f)) && !s.zh?.includes(w.h.replace(/[（(].*?[）)]/g, ''))) errs.push(`${at}: sentence must contain ${w.h} ("${s.zh}")`);
  for (const c of [...(s.zh ?? '')].filter((c) => /[一-鿿]/.test(c))) if (!chars[c] || chars[c].l > w.l) errs.push(`${at}: character ${c} is above HSK${w.l} ("${s.zh}")`);
  const n = [...(s.zh ?? '')].filter((c) => /[一-鿿]/.test(c)).length;
  if (n < 4 || n > [0, 12, 15, 20, 26, 32][w.l]) errs.push(`${at}: ${n} characters; too short or too long for HSK${w.l}`);
  count.set(s.w, (count.get(s.w) ?? 0) + 1);
});
if (errs.length) { console.log(errs.join('\n')); console.log(`\n${errs.length} problem(s)`); process.exit(1); }
console.log(`${process.argv[2]}.json OK: ${data.length} sentences for ${count.size} words`);
