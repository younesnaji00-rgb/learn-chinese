// Copybook sheet (字帖): one row per character, like a printed practice sheet. Tap a row to write it.
import { useEffect, useState } from 'preact/hooks';
import { ArrowLeft, PenLine } from 'lucide-preact';
import { useApp } from '../store';
import { cardId } from '../../core/types';
import { copybookSession, levelCharsInOrder } from '../../core/session';
import { loadCharData } from '../../writing/strokeQuiz';
import type { CharData } from '../../writing/geometry';
import { CopybookCell, StrokeBreakdown } from '../parts/copybook';
import { markSyllable } from '../parts/pinyin';

const PER_PAGE = 10;

export function Copybook({ level }: { level: number }) {
  const ctx = useApp();
  const { course, state } = ctx;
  const all = levelCharsInOrder(course, level);
  const fresh = all.filter((c) => !state.deck[cardId('c', c)]);
  const known = all.filter((c) => state.deck[cardId('c', c)]).sort((a, b) => (state.deck[cardId('c', a)].stability - state.deck[cardId('c', b)].stability));
  const [tab, setTab] = useState<'new' | 'again'>(fresh.length ? 'new' : 'again');
  const list = (tab === 'new' ? fresh : known).slice(0, PER_PAGE);
  const run = (chars: string[]) => ctx.run(copybookSession(course, state.deck, chars, level));

  return (
    <div class="page copybook-page">
      <a class="btn btn-ghost back" href={`#/level/${level}`}><ArrowLeft size={18} aria-hidden="true" /> HSK {level}</a>
      <header class="row between wrap gap-3">
        <div><h1>Copybook</h1><p class="muted small">{fresh.length} of {all.length} HSK {level} characters still to learn. Tap a row to write it: 2 traces, 1 half, 2 from memory.</p></div>
        {list.length > 0 && <button class="btn btn-primary" onClick={() => run(list)}><PenLine size={18} aria-hidden="true" /> Write all {list.length}</button>}
      </header>
      <div class="seg" role="tablist">
        <button role="tab" aria-selected={tab === 'new'} onClick={() => setTab('new')}>Next to learn <span class="num faint">{fresh.length}</span></button>
        <button role="tab" aria-selected={tab === 'again'} onClick={() => setTab('again')}>Practise again <span class="num faint">{known.length}</span></button>
      </div>
      {list.length === 0 ? <p class="muted">{tab === 'new' ? 'Every character of this level is learned.' : 'Characters you learn will show up here.'}</p> : (
        <div class="sheet">
          {list.map((c) => <SheetRow char={c} onClick={() => run([c])} grid={state.settings.grid ?? 'tian'} />)}
        </div>
      )}
    </div>
  );
}

function SheetRow({ char, onClick, grid }: { char: string; onClick: () => void; grid: 'tian' | 'mi' }) {
  const { course } = useApp();
  const info = course.chars[char];
  const [data, setData] = useState<CharData | null>(null);
  useEffect(() => { loadCharData(char).then((d) => setData(d as CharData)).catch(() => {}); }, [char]);
  return (
    <button class="sheet-row" onClick={onClick} aria-label={`Write ${char}${info?.m ? `, ${info.m}` : ''}`}>
      <div class="cb-head">
        <span class="sheet-py">{info?.p ? info.p.split(' ').map(markSyllable).join(' ') : ''}</span>
        {data && <StrokeBreakdown data={data} size={22} />}
      </div>
      {data && (
        <div class="cb-row" aria-hidden="true">
          <CopybookCell data={data} kind="model" grid={grid} />
          <CopybookCell data={data} kind="trace" grid={grid} /><CopybookCell data={data} kind="trace" grid={grid} />
          <CopybookCell data={data} kind="half" grid={grid} />
          {Array.from({ length: 10 }, () => <CopybookCell data={data} kind="blank" grid={grid} />)}
        </div>
      )}
    </button>
  );
}
