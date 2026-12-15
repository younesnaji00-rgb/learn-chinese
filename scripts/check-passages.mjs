// Validates src/content/passages/hsk<N>.json: schema + every hanzi used is a character taught at HSK<=N.
// Usage: node scripts/check-passages.mjs 3
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const level = +process.argv[2];
const file = path.join(root, `src/content/passages/hsk${level}.json`);
const chars = JSON.parse(fs.readFileSync(path.join(root, 'public/data/chars.json'), 'utf8'));
const allowed = new Set(Object.entries(chars).filter(([, v]) => v.l <= level).map(([c]) => c));
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const errs = [];
const han = (s) => [...s].filter((c) => /[一-鿿]/.test(c));
const checkText = (where, s) => { for (const c of han(s)) if (!allowed.has(c)) errs.push(`${where}: character ${c} is not taught by HSK${level} (in "${s}")`); };
const ids = new Set();
const lenLimit = [0, 80, 120, 220, 320, 450][level];
if (!Array.isArray(data)) errs.push('top level must be an array');
data.forEach((p, i) => {
  const at = `[${i}] ${p.id}`;
  if (!new RegExp(`^p${level}-\\d{2}$`).test(p.id)) errs.push(`${at}: id must look like p${level}-01`);
  if (ids.has(p.id)) errs.push(`${at}: duplicate id`); ids.add(p.id);
  if (p.level !== level) errs.push(`${at}: level must be ${level}`);
  if (!['dialogue', 'text'].includes(p.type)) errs.push(`${at}: type must be dialogue or text`);
  if (!p.title?.trim()) errs.push(`${at}: missing English title`);
  if (!Array.isArray(p.lines) || !p.lines.length) errs.push(`${at}: lines must be a non-empty array`);
  for (const [j, l] of (p.lines || []).entries()) {
    if (p.type === 'dialogue' && !/^(男|女)：/.test(l)) errs.push(`${at} line${j}: dialogue lines start with 男： or 女：`);
    checkText(`${at} line${j}`, l);
  }
  const len = han((p.lines || []).join('')).length;
  if (len < 12 || len > lenLimit) errs.push(`${at}: ${len} characters; keep between 12 and ${lenLimit}`);
  if (!Array.isArray(p.en) || p.en.length !== (p.lines || []).length) errs.push(`${at}: en must be an array with one English line per Chinese line`);
  if (!Array.isArray(p.questions) || p.questions.length < 2 || p.questions.length > 5) errs.push(`${at}: need 2-5 questions`);
  for (const [j, q] of (p.questions || []).entries()) {
    const qw = `${at} q${j}`;
    if (!q.zh || !q.en) errs.push(`${qw}: needs zh and en`);
    if (!Array.isArray(q.options) || q.options.length < 3 || q.options.length > 4) errs.push(`${qw}: 3-4 options`);
    if (!Array.isArray(q.optionsEn) || q.optionsEn.length !== (q.options || []).length) errs.push(`${qw}: optionsEn must match options`);
    if (new Set(q.options || []).size !== (q.options || []).length) errs.push(`${qw}: duplicate options`);
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= (q.options || []).length) errs.push(`${qw}: answer must be the index of the right option`);
    checkText(qw, (q.zh || '') + (q.options || []).join(''));
  }
});
if (errs.length) { console.log(errs.join('\n')); console.log(`\n${errs.length} problem(s)`); process.exit(1); }
const answers = data.flatMap((p) => p.questions.map((q) => q.answer));
console.log(`hsk${level}.json OK: ${data.length} passages, ${answers.length} questions; answer positions ${JSON.stringify([0, 1, 2, 3].map((k) => answers.filter((a) => a === k).length))}`);
