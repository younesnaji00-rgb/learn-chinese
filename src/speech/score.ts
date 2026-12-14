// Pronunciation scoring: compare what the recognizer heard with the target, syllable by syllable.
import { pinyin } from 'pinyin-pro';

export interface Syllable { ini: string; fin: string; tone: number; raw: string }
export interface SyllableResult { target: string; heard: string | null; initial: boolean; final: boolean; tone: boolean; score: number }
export interface SpeechScore { score: number; exact: boolean; heard: string; heardPinyin: string; syllables: SyllableResult[] }

const INITIALS = ['zh', 'ch', 'sh', 'b', 'p', 'm', 'f', 'd', 't', 'n', 'l', 'g', 'k', 'h', 'j', 'q', 'x', 'r', 'z', 'c', 's', 'y', 'w'];

/** "zhang4" -> { ini: "zh", fin: "ang", tone: 4 }. Tone 0/5 = neutral (returned as 5). */
export function parseSyllable(s: string): Syllable {
  const m = /^([a-zv:ü]+?)([0-5])?$/.exec(s.toLowerCase().replace('u:', 'v').replace('ü', 'v'));
  const body = m?.[1] ?? s;
  const tone = m?.[2] ? +m[2] || 5 : 5;
  if (body === 'r') return { ini: '', fin: 'er', tone, raw: s }; // erhua 儿 counts as "er"
  const ini = INITIALS.find((i) => body.startsWith(i) && body.length > i.length) ?? '';
  let fin = body.slice(ini.length);
  // treat y/w spellings and j/q/x + u (= ü) consistently
  if ('jqxy'.includes(ini) && fin.startsWith('u')) fin = 'v' + fin.slice(1);
  return { ini, fin, tone, raw: s };
}

/** Hanzi -> numbered syllables, citation tones (no sandhi), e.g. 一个 -> ["yi1","ge4"]. */
export function hanziToSyllables(text: string): string[] {
  const han = [...text].filter((c) => /[㐀-鿿]/.test(c)).join('');
  if (!han) return [];
  return pinyin(han, { toneType: 'num', type: 'array', toneSandhi: false, v: true }) as string[];
}

/** Final pairs learners and recognizers commonly confuse; counted half right. */
const NEAR_FINALS = [['in', 'ing'], ['en', 'eng'], ['an', 'ang'], ['un', 'ong']];
const near = (a: string, b: string) => NEAR_FINALS.some(([x, y]) => (a === x && b === y) || (a === y && b === x));

function compareSyl(t: Syllable, h: Syllable): SyllableResult {
  const initial = t.ini === h.ini;
  const final = t.fin === h.fin;
  const finalScore = final ? 1 : near(t.fin, h.fin) ? 0.5 : 0;
  // a neutral-tone target accepts any tone; a toned target heard as neutral gets half credit
  const tone = t.tone === 5 || t.tone === h.tone;
  const toneScore = tone ? 1 : h.tone === 5 ? 0.5 : 0;
  const score = 0.35 * (initial ? 1 : 0) + 0.4 * finalScore + 0.25 * toneScore;
  return { target: t.raw, heard: h.raw, initial, final, tone, score };
}

/** Align target vs heard syllables (Needleman–Wunsch) so a dropped or extra syllable doesn't shift everything. */
function align(target: Syllable[], heard: Syllable[]): SyllableResult[] {
  const n = target.length, m = heard.length;
  const S = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  const B = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0)); // 0 diag, 1 up (miss), 2 left (extra)
  for (let i = 1; i <= n; i++) { S[i][0] = -0.5 * i; B[i][0] = 1; }
  for (let j = 1; j <= m; j++) { S[0][j] = -0.3 * j; B[0][j] = 2; }
  for (let i = 1; i <= n; i++) for (let j = 1; j <= m; j++) {
    const d = S[i - 1][j - 1] + compareSyl(target[i - 1], heard[j - 1]).score - 0.4;
    const u = S[i - 1][j] - 0.5, l = S[i][j - 1] - 0.3;
    if (d >= u && d >= l) { S[i][j] = d; B[i][j] = 0; } else if (u >= l) { S[i][j] = u; B[i][j] = 1; } else { S[i][j] = l; B[i][j] = 2; }
  }
  const out: SyllableResult[] = [];
  let i = n, j = m;
  while (i > 0) {
    if (j > 0 && B[i][j] === 0) { out.unshift(compareSyl(target[i - 1], heard[j - 1])); i--; j--; }
    else if (j === 0 || B[i][j] === 1) { out.unshift({ target: target[i - 1].raw, heard: null, initial: false, final: false, tone: false, score: 0 }); i--; }
    else j--;
  }
  return out;
}

/**
 * Score recognizer output against the target word.
 * `targetPn` is the course's numbered pinyin ("dian4 hua4"); `alternatives` are the recognizer's guesses.
 * Homophones count as correct: we compare sounds, not characters.
 */
export function scoreSpeech(targetHanzi: string, targetPn: string, alternatives: string[], acceptForms: string[] = []): SpeechScore {
  const target = targetPn.split(/\s+/).map(parseSyllable);
  let best: SpeechScore = { score: 0, exact: false, heard: alternatives[0] ?? '', heardPinyin: '', syllables: target.map((t) => ({ target: t.raw, heard: null, initial: false, final: false, tone: false, score: 0 })) };
  for (const alt of alternatives) {
    const clean = alt.replace(/[\s，。！？、,.!?]/g, '');
    if (!clean) continue;
    const exact = clean === targetHanzi || acceptForms.includes(clean);
    const heardSyl = hanziToSyllables(clean).map(parseSyllable);
    const syllables = exact ? target.map((t) => ({ target: t.raw, heard: t.raw, initial: true, final: true, tone: true, score: 1 })) : align(target, heardSyl);
    const extra = Math.max(0, heardSyl.length - target.length);
    const score = Math.round(100 * Math.max(0, syllables.reduce((a, s) => a + s.score, 0) / target.length - extra * 0.1));
    if (score > best.score || (score === best.score && exact)) best = { score, exact, heard: clean, heardPinyin: heardSyl.map((s) => s.raw).join(' '), syllables };
  }
  return best;
}

export const PASS_SCORE = 80;
