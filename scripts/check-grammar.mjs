// Validates src/content/grammar/hsk<N>.json: schema + every hanzi used is a character taught at HSK<=N.
// Usage: node scripts/check-grammar.mjs 3
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const level = +process.argv[2];
const file = path.join(root, `src/content/grammar/hsk${level}.json`);
const chars = JSON.parse(fs.readFileSync(path.join(root, 'public/data/chars.json'), 'utf8'));
const allowed = new Set(Object.entries(chars).filter(([, v]) => v.l <= level).map(([c]) => c));
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const errs = [];
const han = (s) => [...s].filter((c) => /[一-鿿]/.test(c));
const checkText = (where, s) => { for (const c of han(s)) if (!allowed.has(c)) errs.push(`${where}: character ${c} is not taught by HSK${level} (in "${s}")`); };
const ids = new Set();
if (!Array.isArray(data)) errs.push('top level must be an array');
data.forEach((g, i) => {
  const at = `[${i}] ${g.id}`;
  for (const k of ['id', 'title', 'pattern', 'explanation']) if (typeof g[k] !== 'string' || !g[k].trim()) errs.push(`${at}: missing ${k}`);
  if (!new RegExp(`^g${level}-\\d{2}$`).test(g.id)) errs.push(`${at}: id must look like g${level}-01`);
  if (ids.has(g.id)) errs.push(`${at}: duplicate id`); ids.add(g.id);
  if (g.level !== level) errs.push(`${at}: level must be ${level}`);
  checkText(`${at} pattern`, g.pattern.replace(/[A-Za-z]/g, ''));
  if (!Array.isArray(g.examples) || g.examples.length < 3) errs.push(`${at}: need >= 3 examples`);
  for (const [j, e] of (g.examples || []).entries()) {
    for (const k of ['zh', 'py', 'en']) if (!e[k]) errs.push(`${at} ex${j}: missing ${k}`);
    if (e.zh) checkText(`${at} ex${j}`, e.zh);
  }
  if (!Array.isArray(g.drills) || g.drills.length < 2) errs.push(`${at}: need >= 2 drills`);
  for (const [j, d] of (g.drills || []).entries()) {
    const dw = `${at} drill${j}`;
    if (!d.en) errs.push(`${dw}: missing en`);
    if (d.type === 'fill') {
      if (!d.zh?.includes('___')) errs.push(`${dw}: fill drill needs ___ in zh`);
      if (!Array.isArray(d.options) || d.options.length !== 4 || !d.options.includes(d.answer)) errs.push(`${dw}: fill needs 4 options including answer`);
      if (new Set(d.options || []).size !== 4) errs.push(`${dw}: duplicate options`);
      checkText(dw, (d.zh || '') + (d.options || []).join(''));
    } else if (d.type === 'order') {
      if (!Array.isArray(d.tokens) || d.tokens.length < 3 || d.tokens.length > 7) errs.push(`${dw}: order needs 3-7 tokens`);
      if (new Set(d.tokens || []).size !== (d.tokens || []).length) errs.push(`${dw}: duplicate tokens make order ambiguous`);
      checkText(dw, (d.tokens || []).join(''));
      for (const a of d.accept || []) if ([...a].sort().join('|') !== [...(d.tokens || [])].sort().join('|')) errs.push(`${dw}: accept entry is not a reordering of tokens`);
    } else errs.push(`${dw}: type must be fill or order`);
  }
});
if (errs.length) { console.log(errs.join('\n')); console.log(`\n${errs.length} problem(s)`); process.exit(1); }
console.log(`hsk${level}.json OK: ${data.length} grammar points`);
