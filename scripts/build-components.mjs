// Builds src/content/components.json: how each course character is put together.
// Source: Make Me a Hanzi dictionary.txt (LGPL-3.0, derived from Unihan and CJKlib).
// Run once with network access:  node scripts/build-components.mjs [path/to/dictionary.txt]
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const URL_ = 'https://raw.githubusercontent.com/skishore/makemeahanzi/master/dictionary.txt';
const src = process.argv[2] ? fs.readFileSync(process.argv[2], 'utf8') : await (await fetch(URL_)).text();
const D = new Map(src.trim().split('\n').map((l) => { const j = JSON.parse(l); return [j.character, j]; }));
const chars = JSON.parse(fs.readFileSync(path.join(root, 'public/data/chars.json'), 'utf8'));

// Short names for radical forms whose dictionary entry is missing or unhelpful.
const NAMES = {
  '丷': 'two dots (eight, horns)', '⺼': 'flesh (written like 月)', '丨': 'vertical line', '丶': 'dot', '丿': 'slash', '乂': 'cross',
  '龶': 'top of 生 (grow)', '⺈': 'knife (top form)', '⺍': 'small (top form)', '⺌': 'small (top form)', '⺊': 'divining crack',
  '氺': 'water (bottom form)', '犾': 'two dogs', '吂': 'mouth + lose', '圤': 'clod of earth', '屚': 'leaking roof',
  '亻': 'person', '氵': 'water', '扌': 'hand', '讠': 'speech', '忄': 'heart', '纟': 'silk, thread', '钅': 'metal', '饣': 'food',
  '礻': 'spirit, altar', '衤': 'clothing', '艹': 'grass', '⺮': 'bamboo', '宀': 'roof', '冖': 'cover', '辶': 'walk', '廴': 'stride',
  '阝': 'mound / town', '刂': 'knife', '犭': 'dog, animal', '灬': 'fire (bottom form)', '罒': 'net', '攵': 'tap, hit', '彳': 'step',
  '疒': 'sickness', '尸': 'body, corpse', '囗': 'enclosure', '冂': 'border', '冫': 'ice', '亠': 'lid', '厶': 'private', '彡': 'hair, streaks',
  '夂': 'go slowly', '耂': 'old (top form)', '⺗': 'heart (bottom form)', '⺶': 'sheep (top form)', '⺳': 'net (top form)', '𠂉': 'top of 每',
  '覀': 'west, cover', '⻊': 'foot', '⺧': 'ox (top form)', '肀': 'brush (top form)', '⺆': 'border', '乚': 'hook', '乛': 'hook', '𠂇': 'hand (left form)', '臱': 'edge (old form)', '冃': 'hat', '⺷': 'sheep (top form)',
};
const short = (d = '') => {
  let s = d.split(';')[0].trim();
  if (s.length > 28) s = s.split(',')[0].trim();
  return s.length > 32 ? s.slice(0, 30) + '…' : s;
};
const parts = (ids) => [...(ids ?? '')].filter((c) => !/[⿰-⿻？]/.test(c));

const out = { chars: {}, comps: {} };
for (const c of Object.keys(chars)) {
  const d = D.get(c);
  if (!d) continue;
  const e = d.etymology ?? {};
  const ps = parts(d.decomposition);
  out.chars[c] = {
    d: d.decomposition, r: d.radical,
    // t: how it's built — sound (meaning part + sound part), idea (parts combine meanings), picture
    ...(e.type ? { t: { pictophonetic: 'sound', ideographic: 'idea', pictographic: 'picture' }[e.type] ?? e.type } : {}),
    ...(e.semantic ? { s: e.semantic } : {}), ...(e.phonetic ? { f: e.phonetic } : {}), ...(e.hint ? { h: e.hint } : {}),
  };
  for (const p of [...ps, d.radical, e.semantic, e.phonetic].filter(Boolean)) {
    if (out.comps[p]) continue;
    const pd = D.get(p);
    out.comps[p] = { m: NAMES[p] ?? short(pd?.definition) ?? '', ...(pd?.pinyin?.[0] ? { py: pd.pinyin[0] } : {}) };
  }
}
const missing = Object.entries(out.comps).filter(([, v]) => !v.m).map(([k]) => k);
fs.writeFileSync(path.join(root, 'src/content/components.json'), JSON.stringify(out));
console.log(`characters ${Object.keys(out.chars).length}, components ${Object.keys(out.comps).length}, without a meaning: ${missing.join(' ') || 'none'}`);
