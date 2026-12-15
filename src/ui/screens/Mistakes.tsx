// Mistakes notebook: everything you keep getting wrong, filtered by skill, with a drill.
import { useState } from 'preact/hooks';
import { ArrowLeft, ArrowRight, NotebookPen } from 'lucide-preact';
import type { Skill } from '../../core/types';
import { parseCardId } from '../../core/types';
import { mistakes, mistakesDrill } from '../../core/mistakes';
import { useApp } from '../store';
import { prefsOf } from '../plan';
import { fmt } from '../parts/bits';

const SKILL: Record<Skill, string> = { reading: 'Meaning', listening: 'Listening & tones', speaking: 'Speaking', writing: 'Writing & typing', grammar: 'Grammar' };

export function Mistakes() {
  const ctx = useApp();
  const { course, state } = ctx;
  const now = ctx.now();
  const describe = (id: string) => {
    const { kind, ref } = parseCardId(id);
    if (kind === 'w') { const w = course.byId.get(+ref); return w && { han: w.h, sub: `${w.p} · ${w.m[0].split(';')[0]}` }; }
    if (kind === 'c') { const c = course.chars[ref]; return { han: ref, sub: c ? c.m.split(';')[0] : '' }; }
    if (kind === 'g') { const g = course.grammarById.get(ref); return g && { han: g.pattern, sub: g.title }; }
    const p = course.passageById.get(ref); return p && { han: '', sub: `Passage: ${p.title}` };
  };
  // ignore cards whose content no longer exists (e.g. renamed in an update)
  const all = mistakes(state.deck, now).filter((m) => describe(m.id));
  const [skill, setSkill] = useState<Skill | 'all'>('all');
  const list = skill === 'all' ? all : all.filter((m) => m.skill === skill);
  const counts = (s: Skill) => all.filter((m) => m.skill === s).length;
  const fmtDay = (t: number) => { const d = Math.floor((now - t) / 86_400_000); return d <= 0 ? 'today' : d === 1 ? 'yesterday' : `${d} days ago`; };


  return (
    <div class="page">
      <a class="btn btn-ghost back" href="#/review"><ArrowLeft size={18} aria-hidden="true" /> Flashcards</a>
      <header class="page-head"><div class="stack gap-1"><span class="eyebrow">Mistakes notebook</span>
        <h1 class="num">{all.length ? `${fmt(all.length)} to fix` : 'Nothing to fix'}</h1></div></header>
      {!all.length ? (
        <div class="panel stack gap-3">
          <NotebookPen size={24} strokeWidth={1.75} aria-hidden="true" class="skill-icon" />
          <p class="prose">Cards you get wrong twice, or that slip and haven't come back yet, collect here. Answer one right twice in a row and it leaves the notebook.</p>
        </div>
      ) : (
        <>
          <button class="btn btn-primary btn-lg mistakes-go" onClick={() => ctx.run(mistakesDrill(course, state.deck, list, prefsOf(ctx), now))}>
            Drill {list.length > 20 ? '20 of these' : 'these'} mistakes <ArrowRight size={20} aria-hidden="true" />
          </button>
          <div class="seg" role="radiogroup" aria-label="Skill" style={{ margin: 'var(--s-4) 0' }}>
            <button role="radio" aria-checked={skill === 'all'} onClick={() => setSkill('all')}>All <span class="num faint">{all.length}</span></button>
            {(Object.keys(SKILL) as Skill[]).filter((s) => counts(s)).map((s) => (
              <button role="radio" aria-checked={skill === s} onClick={() => setSkill(s)}>{SKILL[s]} <span class="num faint">{counts(s)}</span></button>
            ))}
          </div>
          <ul class="word-list panel flush">
            {list.map((m) => {
              const d = describe(m.id)!;
              return (
                <li class="word-row mistake-row">
                  {d.han && <span class="han word-han" lang="zh-CN">{d.han}</span>}
                  <span class="grow small word-m">{d.sub}</span>
                  <span class="chip bad num">{m.misses}× wrong</span>
                  <span class="tiny faint mistake-meta">{SKILL[m.skill]} · {fmtDay(m.lastMiss)}</span>
                </li>
              );
            })}
          </ul>
          <p class="small muted" style={{ marginTop: 'var(--s-3)' }}>Each is drilled in the skill you missed it in. Two right answers in a row clear it.</p>
        </>
      )}
    </div>
  );
}
