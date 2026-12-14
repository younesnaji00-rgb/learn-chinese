// Stroke data loading, and Hanzi Writer for stroke-order animations. Writing practice lives in WritingPad.
import HanziWriter from 'hanzi-writer';

export const strokeUrl = (c: string) => `${import.meta.env.BASE_URL}strokes/${encodeURIComponent(c)}.json`;

const cache = new Map<string, Promise<unknown>>();
export function loadCharData(c: string) {
  if (!cache.has(c)) cache.set(c, fetch(strokeUrl(c)).then((r) => { if (!r.ok) throw new Error(`no stroke data for ${c}`); return r.json(); }));
  return cache.get(c)!;
}

export interface QuizOptions {
  size: number; showOutline: boolean; strokeColor?: string; outlineColor?: string; highlightColor?: string; drawingColor?: string; radicalColor?: string;
  onStroke?: (done: number, total: number) => void; onMistake?: (count: number) => void;
}

export function createWriter(el: HTMLElement, char: string, o: Pick<QuizOptions, 'size' | 'strokeColor' | 'outlineColor' | 'radicalColor'>) {
  return HanziWriter.create(el, char, {
    width: o.size, height: o.size, padding: Math.round(o.size * 0.06), showOutline: true, showCharacter: true,
    strokeColor: o.strokeColor, outlineColor: o.outlineColor, radicalColor: o.radicalColor,
    strokeAnimationSpeed: 1.2, delayBetweenStrokes: 180,
    charDataLoader: (c: string, done: (d: never) => void, fail: (e: unknown) => void) => { loadCharData(c).then((d) => done(d as never), fail); },
  });
}

