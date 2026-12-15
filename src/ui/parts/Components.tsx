// "Built from": the parts a character is made of, what they mean, and which other characters share them.
import { useEffect, useState } from 'preact/hooks';
import { useApp } from '../store';

export interface CompData {
  chars: Record<string, { d: string; r: string; t?: 'sound' | 'idea' | 'picture'; s?: string; f?: string; h?: string }>;
  comps: Record<string, { m: string; py?: string }>;
}
let loading: Promise<CompData> | null = null;
let loaded: CompData | null = null;
/** Loaded on first use (a separate ~150 KB chunk, cached offline like the rest of the app). */
export function useComponents(): CompData | null {
  const [d, setD] = useState<CompData | null>(loaded);
  useEffect(() => {
    if (loaded) return;
    loading ??= import('../../content/components.json').then((m) => (loaded = (m.default ?? m) as unknown as CompData));
    loading.then(setD).catch(() => {});
  }, []);
  return d;
}

const STROKES = new Set('一丨丶丿乙乛乚亅⺈⺊'.split(''));
const IDS = /[⿰-⿻？]/;
/** Leaf parts of a decomposition, nested ones expanded when they aren't characters you'd recognise. */
export function partsOf(data: CompData, c: string): string[] {
  const e = data.chars[c];
  if (!e) return [];
  return [...new Set([...e.d].filter((x) => !IDS.test(x) && x !== c))];
}

let index: Map<string, string[]> | null = null;
/** component -> course characters containing it */
function sharedIndex(data: CompData) {
  if (index) return index;
  index = new Map();
  for (const [c, e] of Object.entries(data.chars)) {
    for (const p of new Set([...e.d].filter((x) => !IDS.test(x) && !STROKES.has(x)))) {
      if (!index.has(p)) index.set(p, []);
      index.get(p)!.push(c);
    }
  }
  return index;
}

export function Components({ char, compact = false }: { char: string; compact?: boolean }) {
  const { state, course } = useApp();
  const data = useComponents();
  if (!data) return null;
  const e = data.chars[char];
  if (!e) return null;
  const parts = partsOf(data, char);
  if (!parts.length || e.d === '？') return null;
  const role = (p: string) => (p === e.s ? 'meaning' : p === e.f ? 'sound' : '');
  const name = (p: string) => data.comps[p]?.m || '';
  const chips = parts.map((p) => {
    const r = role(p);
    const py = data.comps[p]?.py;
    return (
      <span class={`comp${r ? ` ${r}` : ''}`}>
        <span class="han comp-han" lang="zh-CN">{p}</span>
        <span class="tiny">{name(p)}{r === 'sound' && py ? ` · sounds like ${py}` : ''}</span>
        {r && <span class="tiny comp-role">{r}</span>}
      </span>
    );
  });
  if (compact) {
    return (
      <div class="comp-line row gap-2 wrap">
        <span class="han comp-of" lang="zh-CN">{char}</span><span class="faint" aria-hidden="true">=</span>{chips}
      </div>
    );
  }
  const why =
    e.t === 'sound' && e.s && e.f ? `${e.s} (${name(e.s)}) hints at the meaning; ${e.f} hints at the sound${data.comps[e.f]?.py ? ` (${data.comps[e.f].py})` : ''}.`
    : e.h ? (e.t === 'picture' ? `A picture: ${e.h.charAt(0).toLowerCase()}${e.h.slice(1)}` : e.h)
    : '';
  // other characters with one of these parts: ones you know first, then ones coming up
  const idx = sharedIndex(data);
  const learned = (c: string) => !!state.deck[`c:${c}`];
  const others = [...new Set(parts.filter((p) => !STROKES.has(p)).flatMap((p) => idx.get(p) ?? []))].filter((c) => c !== char && course.chars[c]);
  const known = others.filter(learned).slice(0, 8);
  const next = known.length < 4 ? others.filter((c) => !learned(c)).sort((a, b) => course.chars[a].l - course.chars[b].l).slice(0, 6 - known.length) : [];
  return (
    <div class="stack gap-2 comps">
      <span class="eyebrow">Built from</span>
      <div class="row gap-2 wrap">{chips}</div>
      {why && <p class="small muted">{why}</p>}
      {(known.length > 0 || next.length > 0) && (
        <p class="small"><span class="faint">Same parts: </span>
          {known.map((c) => <span class="han comp-rel" lang="zh-CN" title={course.chars[c].m}>{c}</span>)}
          {next.length > 0 && <span class="faint">{known.length ? ' · coming up ' : 'coming up '}</span>}
          {next.map((c) => <span class="han comp-rel faint" lang="zh-CN" title={course.chars[c].m}>{c}</span>)}
        </p>
      )}
    </div>
  );
}
