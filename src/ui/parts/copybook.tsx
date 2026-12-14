// Copybook (字帖) pieces: the stroke-by-stroke breakdown and the practice row of 田字格 cells.
import type { CharData } from '../../writing/geometry';
import type { Round } from '../../core/exercises';
import { ghostStrokes } from './WritingPad';

const INNER = 'translate(6 6) scale(0.0859375) translate(0 900) scale(1 -1)'; // 88/1024, same 6% padding as the pad

function Grid({ kind }: { kind: 'tian' | 'mi' }) {
  return (
    <g class="cb-grid">
      <path class="cb-soft" d={`M50 0V100M0 50H100${kind === 'mi' ? 'M0 0L100 100M100 0L0 100' : ''}`} />
      <rect class="cb-frame" x="0.75" y="0.75" width="98.5" height="98.5" />
    </g>
  );
}

/** One 田字格 cell: the model, a faint trace, half the strokes, or blank, plus your ink once written. */
export function CopybookCell({ data, kind, grid, ink, active, onClick, label }: {
  data: CharData; kind: 'model' | Round; grid: 'tian' | 'mi'; ink?: string; active?: boolean; onClick?: () => void; label?: string;
}) {
  const ghost = kind === 'model' ? [] : ghostStrokes(kind, data.strokes.length);
  const Tag = onClick ? 'button' : 'div';
  return (
    <Tag class={`cb-cell${active ? ' active' : ''}${ink ? ' filled' : ''}`} onClick={onClick} aria-label={label} aria-current={active ? 'step' : undefined}>
      <svg viewBox="0 0 100 100" aria-hidden="true">
        <Grid kind={grid} />
        <g transform={INNER}>
          {kind === 'model' && data.strokes.map((d) => <path class="cb-model" d={d} />)}
          {ghost.map((i) => <path class="cb-ghost" d={data.strokes[i]} />)}
        </g>
        {ink && <image href={ink} x="0" y="0" width="100" height="100" />}
      </svg>
    </Tag>
  );
}

/** The character built up stroke by stroke, newest stroke highlighted (like the top line of a 字帖). */
export function StrokeBreakdown({ data, upTo, size = 30 }: { data: CharData; upTo?: number; size?: number }) {
  const n = data.strokes.length;
  return (
    <ol class="cb-steps" aria-label={`Stroke order, ${n} strokes`}>
      {Array.from({ length: n }, (_, k) => (
        <li class={upTo !== undefined && k === upTo ? 'now' : upTo !== undefined && k < upTo ? 'past' : ''}>
          <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden="true">
            <g transform={INNER}>
              {data.strokes.slice(0, k + 1).map((d, i) => <path class={i === k ? 'cb-new' : 'cb-old'} d={d} />)}
            </g>
          </svg>
        </li>
      ))}
    </ol>
  );
}
