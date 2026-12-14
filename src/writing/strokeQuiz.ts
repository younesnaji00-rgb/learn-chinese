// Handwriting practice with Hanzi Writer: stroke-by-stroke checking with finger or stylus.
import HanziWriter from 'hanzi-writer';
import { Rating, type Grade } from '../core/srs';

export const strokeUrl = (c: string) => `${import.meta.env.BASE_URL}strokes/${encodeURIComponent(c)}.json`;

const cache = new Map<string, Promise<unknown>>();
export function loadCharData(c: string) {
  if (!cache.has(c)) cache.set(c, fetch(strokeUrl(c)).then((r) => { if (!r.ok) throw new Error(`no stroke data for ${c}`); return r.json(); }));
  return cache.get(c)!;
}

export interface QuizOutcome { mistakes: number; hints: number; ms: number }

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

/** Start a quiz; resolves when the character is complete. `hint()` flashes the next stroke and counts as a hint. */
export function startQuiz(el: HTMLElement, char: string, o: QuizOptions) {
  const writer = HanziWriter.create(el, char, {
    width: o.size, height: o.size, padding: Math.round(o.size * 0.06), showOutline: o.showOutline, showCharacter: false,
    strokeColor: o.strokeColor, outlineColor: o.outlineColor, highlightColor: o.highlightColor, drawingColor: o.drawingColor,
    drawingWidth: Math.max(4, Math.round(o.size / 40)), showHintAfterMisses: 3, highlightOnComplete: true,
    charDataLoader: (c: string, done: (d: never) => void, fail: (e: unknown) => void) => { loadCharData(c).then((d) => done(d as never), fail); },
  });
  const t0 = performance.now();
  let hints = 0, total = 0, mistakes = 0;
  const result = new Promise<QuizOutcome>((resolve) => {
    writer.quiz({
      onMistake: (s: { totalMistakes: number }) => { mistakes = s.totalMistakes; o.onMistake?.(mistakes); },
      onCorrectStroke: (s: { strokeNum: number; strokesRemaining: number }) => { total = s.strokeNum + 1 + s.strokesRemaining; o.onStroke?.(s.strokeNum + 1, total); },
      onComplete: (s: { totalMistakes: number }) => resolve({ mistakes: s.totalMistakes, hints, ms: performance.now() - t0 }),
    });
  });
  return {
    writer, result,
    hint() { hints++; writer.highlightStroke?.((writer as unknown as { _quiz?: { _currentStrokeIndex: number } })._quiz?._currentStrokeIndex ?? 0); },
    showOutline() { hints++; writer.showOutline(); },
  };
}

/** Grade a handwriting attempt. Strokes count matters: 2 slips on a 15-stroke char is still decent. */
export function gradeWriting(o: QuizOutcome, strokes: number, outlineShown: boolean): Grade {
  const allowance = Math.max(1, Math.round(strokes / 6));
  if (o.hints > 1 || o.mistakes > allowance * 3) return Rating.Again;
  if (o.hints === 1 || o.mistakes > allowance) return Rating.Hard;
  if (!outlineShown && o.mistakes === 0 && o.ms < strokes * 1500) return Rating.Easy;
  return Rating.Good;
}
