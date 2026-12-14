// Pinyin rendering: tone-marked syllables coloured by tone.
const MARKS: Record<string, string[]> = {
  a: ['ā', 'á', 'ǎ', 'à'], e: ['ē', 'é', 'ě', 'è'], i: ['ī', 'í', 'ǐ', 'ì'], o: ['ō', 'ó', 'ǒ', 'ò'], u: ['ū', 'ú', 'ǔ', 'ù'], v: ['ǖ', 'ǘ', 'ǚ', 'ǜ'],
};

export const toneOf = (syl: string) => +(syl.match(/(\d)$/)?.[1] ?? 5) || 5;

/** "hao3" -> "hǎo" (standard placement: a/e first, then the o of "ou", else the last vowel). */
export function markSyllable(syl: string): string {
  const m = /^([a-zv]+)(\d)?$/i.exec(syl);
  if (!m) return syl;
  let body = m[1].toLowerCase();
  const tone = +(m[2] ?? 5);
  if (body === 'r') return 'r';
  if (tone >= 1 && tone <= 4) {
    let idx = body.search(/[ae]/);
    if (idx < 0) idx = body.indexOf('ou');
    if (idx < 0) { for (let i = body.length - 1; i >= 0; i--) if ('iouv'.includes(body[i])) { idx = i; break; } }
    if (idx >= 0) body = body.slice(0, idx) + MARKS[body[idx]][tone - 1] + body.slice(idx + 1);
  }
  return body.replace(/v/g, 'ü');
}

/** Numbered pinyin "dian4 nao3" with overridden tones -> marked "diànnǎo" (for tone-choice options). */
export function withTones(pn: string, tones: string): string {
  return pn.split(' ').map((s, i) => markSyllable(s.replace(/\d$/, '') + (tones[i] ?? '5'))).join(' ');
}

export function Pinyin({ pn, class: cls = '', colored = true }: { pn: string; class?: string; colored?: boolean }) {
  const syl = pn.split(' ');
  return (
    <span class={`pinyin ${cls}`}>
      {syl.map((s, i) => (
        <span class={colored ? `t${toneOf(s)}` : ''}>{markSyllable(s)}{i < syl.length - 1 ? ' ' : ''}</span>
      ))}
    </span>
  );
}
