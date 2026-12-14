import { Rating, type Grade } from '../core/srs';

export interface WriteOutcome { mistakes: number; hints: number; ms: number }

/** Grade a handwriting attempt. Stroke count matters: 2 slips on a 15-stroke character is still decent. */
export function gradeWriting(o: WriteOutcome, strokes: number, assisted = false): Grade {
  const allowance = Math.max(1, Math.round(strokes / 6));
  if (o.hints > 1 || o.mistakes > allowance * 3) return Rating.Again;
  if (o.hints === 1 || o.mistakes > allowance) return Rating.Hard;
  if (!assisted && o.mistakes === 0 && o.ms < strokes * 1800) return Rating.Easy;
  return Rating.Good;
}
