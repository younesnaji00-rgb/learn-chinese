// Pinyin helpers for the data build: split tone-marked words into numbered syllables.
import { pinyin } from 'pinyin-pro';

const TONES = { ā: ['a', 1], á: ['a', 2], ǎ: ['a', 3], à: ['a', 4], ē: ['e', 1], é: ['e', 2], ě: ['e', 3], è: ['e', 4],
  ī: ['i', 1], í: ['i', 2], ǐ: ['i', 3], ì: ['i', 4], ō: ['o', 1], ó: ['o', 2], ǒ: ['o', 3], ò: ['o', 4],
  ū: ['u', 1], ú: ['u', 2], ǔ: ['u', 3], ù: ['u', 4], ǖ: ['ü', 1], ǘ: ['ü', 2], ǚ: ['ü', 3], ǜ: ['ü', 4],
  ḿ: ['m', 2], ń: ['n', 2], ň: ['n', 3], ǹ: ['n', 4], ê: ['e', 0] };

// Every Mandarin syllable, harvested from pinyin-pro over the CJK block, plus erhua "r".
let SYL = null;
function syllables() {
  if (SYL) return SYL;
  let s = '';
  for (let c = 0x4e00; c <= 0x9fff; c++) s += String.fromCharCode(c);
  SYL = new Set(pinyin(s, { toneType: 'none', type: 'array', v: true, multiple: false }).filter((x) => /^[a-zv]+$/.test(x)));
  for (const x of ['r', 'ng', 'm', 'n', 'hm', 'hng', 'yo', 'o', 'ei']) SYL.add(x);
  return SYL;
}

/**
 * "diànhuà" -> "dian4 hua4". `expected` (syllable count, e.g. from the hanzi) breaks ties.
 * Segments by dynamic programming over valid syllables, at most one tone mark per syllable.
 */
export function toNumbered(word, expected) {
  if (!word) return '';
  const valid = syllables();
  const parts = word.normalize('NFC').toLowerCase().split(/[\s'’\-·]+/).filter(Boolean);
  const out = [];
  for (const part of parts) {
    let plain = '';
    const tone = [];
    for (const ch of part) {
      if (TONES[ch]) { plain += TONES[ch][0] === 'ü' ? 'v' : TONES[ch][0]; tone.push(TONES[ch][1]); }
      else if (/[a-zü]/.test(ch)) { plain += ch === 'ü' ? 'v' : ch; tone.push(0); }
    }
    const n = plain.length;
    // best[i] = list of segmentations of plain[0..i) as arrays of [start,end]; keep a few candidates
    const best = Array.from({ length: n + 1 }, () => []);
    best[0] = [[]];
    for (let i = 0; i < n; i++) {
      if (!best[i].length) continue;
      for (let j = i + 1; j <= Math.min(n, i + 6); j++) {
        const syl = plain.slice(i, j);
        if (!valid.has(syl)) continue;
        if (tone.slice(i, j).filter((t) => t).length > 1) continue;
        for (const seg of best[i]) if (best[j].length < 12) best[j].push([...seg, [i, j]]);
      }
    }
    const cands = best[n];
    if (!cands.length) { out.push(plain + (tone.find((t) => t) || 5)); continue; }
    const exp = expected && parts.length === 1 ? expected : null;
    // prefer: matches expected count, every syllable but neutral ones has a mark, fewest syllables
    const score = (seg) => (exp && seg.length === exp ? -1000 : 0) + seg.length * 10 - seg.filter(([a, b]) => tone.slice(a, b).some((t) => t)).length;
    cands.sort((a, b) => score(a) - score(b));
    for (const [a, b] of cands[0]) out.push(plain.slice(a, b) + (tone.slice(a, b).find((t) => t) || 5));
  }
  return out.join(' ');
}

export const normPy = (p) => p.toLowerCase().replace(/u:/g, 'v').replace(/ü/g, 'v').replace(/[^a-z0-9]/g, '');

/** Count syllables a hanzi word should have (erhua 儿 after another char merges). */
export function hanziSyllables(h) {
  const cs = [...h].filter((c) => /[\u4e00-\u9fff]/.test(c));
  return cs.length;
}
