import { useMemo, useState } from 'preact/hooks';
import { Search, ArrowLeft } from 'lucide-preact';
import { useApp } from '../store';
import { cardId } from '../../core/types';
import { State } from '../../core/srs';
import { Hanzi, fmt } from '../parts/bits';
import { Pinyin } from '../parts/pinyin';
import { SayButton } from '../ex/common';
import { LearnWord } from '../ex/learn';

const norm = (s: string) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/ü/g, 'v').replace(/\s+/g, '');

export function Library() {
  const { course, state } = useApp();
  const [tab, setTab] = useState<'words' | 'grammar'>('words');
  const [q, setQ] = useState('');
  const [level, setLevel] = useState(0);
  const [open, setOpen] = useState<number | null>(null);
  const [openG, setOpenG] = useState<string | null>(null);
  const words = useMemo(() => {
    const nq = norm(q);
    return course.words.filter((w) => (!level || w.l === level) && (!nq || w.h.includes(q.trim()) || norm(w.p).includes(nq) || w.pn.replace(/[\d\s]/g, '').includes(nq) || w.m.some((m) => m.toLowerCase().includes(q.toLowerCase().trim()))));
  }, [q, level]);
  const grammar = course.grammar.filter((g) => (!level || g.level === level) && (!q || (g.title + g.pattern + g.explanation).toLowerCase().includes(q.toLowerCase())));
  if (open !== null) return (
    <div class="page">
      <button class="btn btn-ghost back" onClick={() => setOpen(null)}><ArrowLeft size={18} aria-hidden="true" /> Library</button>
      <div class="panel"><LearnWord wordId={open} onDone={() => setOpen(null)} /></div>
    </div>
  );
  const status = (id: number) => { const c = state.deck[cardId('w', id)]; return !c ? '' : c.state === State.Review ? 'Known' : 'Learning'; };
  const shown = words.slice(0, 300);
  return (
    <div class="page">
      <header class="page-head"><h1>Library</h1>
        <div class="seg" role="tablist">
          <button role="tab" aria-selected={tab === 'words'} onClick={() => setTab('words')}>Words <span class="num faint">{fmt(course.words.length)}</span></button>
          <button role="tab" aria-selected={tab === 'grammar'} onClick={() => setTab('grammar')}>Grammar <span class="num faint">{course.grammar.length}</span></button>
        </div>
      </header>
      <div class="row gap-3 wrap" style={{ marginBottom: 'var(--s-5)' }}>
        <label class="search grow"><Search size={18} aria-hidden="true" /><span class="sr-only">Search</span>
          <input class="input" type="search" placeholder={tab === 'words' ? 'Search 你好, nihao or hello' : 'Search 把, comparison…'} value={q} onInput={(e) => setQ((e.target as HTMLInputElement).value)} /></label>
        <div class="seg" role="radiogroup" aria-label="Level">
          {[0, 1, 2, 3, 4, 5].map((l) => <button role="radio" aria-checked={level === l} onClick={() => setLevel(l)}>{l ? `HSK ${l}` : 'All'}</button>)}
        </div>
      </div>
      {tab === 'words' ? (
        <>
          <ul class="word-list panel flush">
            {shown.map((w) => (
              <li><button class="word-row" onClick={() => setOpen(w.id)}>
                <Hanzi text={w.h} pn={w.pn} class="word-han" colored={state.settings.toneColors} />
                <Pinyin pn={w.pn} class="word-py" colored={false} />
                <span class="grow small word-m">{w.m.slice(0, 2).join('; ')}</span>
                <span class="tiny faint">HSK {w.l}</span>
                <span class={`tiny word-st ${status(w.id) === 'Known' ? 'good-text' : 'faint'}`}>{status(w.id)}</span>
              </button></li>
            ))}
          </ul>
          {!words.length && <p class="muted" style={{ padding: 'var(--s-5)' }}>No words match "{q}". Try pinyin without tones (nihao) or an English word.</p>}
          {words.length > shown.length && <p class="small muted" style={{ marginTop: 'var(--s-3)' }}>Showing 300 of {fmt(words.length)}. Search or pick a level to narrow it down.</p>}
        </>
      ) : (
        <ul class="word-list panel flush">
          {grammar.map((g) => (
            <li>
              <button class="word-row" onClick={() => setOpenG(openG === g.id ? null : g.id)} aria-expanded={openG === g.id}>
                <span class="grow"><strong class="small">{g.title}</strong><span class="small muted han" style={{ display: 'block' }}>{g.pattern}</span></span>
                <span class="tiny faint">HSK {g.level}</span>
              </button>
              {openG === g.id && (
                <div class="grammar-detail stack gap-3">
                  <p class="prose">{g.explanation}</p>
                  {g.examples.map((e) => <div class="row gap-3"><SayButton text={e.zh} label="Play" /><div><p class="han">{e.zh}</p><p class="small muted">{e.py} · {e.en}</p></div></div>)}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
