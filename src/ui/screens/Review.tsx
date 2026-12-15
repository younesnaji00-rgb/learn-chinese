import { Layers, PenLine, Puzzle, BookOpenText, NotebookPen, ArrowRight } from 'lucide-preact';
import { mistakes } from '../../core/mistakes';
import { useApp } from '../store';
import { reviewSession } from '../../core/session';
import { dueCards, State } from '../../core/srs';
import { prefsOf } from '../plan';
import { fmt } from '../parts/bits';

export function Review() {
  const ctx = useApp();
  const { course, state } = ctx;
  const now = ctx.now();
  const due = dueCards(state.deck, now);
  const by = (k: string) => due.filter((id) => id[0] === k).length;
  const cards = Object.values(state.deck);
  const learned = cards.filter((c) => c.state === State.Review).length;
  const tomorrow = dueCards(state.deck, now + 86_400_000).length - due.length;
  const start = (filter?: (id: string) => boolean, title = 'Reviews') => ctx.run({ ...reviewSession(course, state.deck, now, prefsOf(ctx), state.settings.maxReviews, filter), title });
  const cap = state.settings.maxReviews;
  const mist = mistakes(state.deck, now).length;
  return (
    <div class="page">
      <header class="page-head"><div class="stack gap-1"><span class="eyebrow">Flashcards</span><h1 class="num">{due.length ? `${fmt(due.length)} cards due` : 'All caught up'}</h1></div>
        {due.length > 0 && <button class="btn btn-primary btn-lg" onClick={() => start()}>Review {cap && due.length > cap ? `${cap} now` : 'all'}</button>}
      </header>
      {!cards.length ? (
        <div class="panel stack gap-3"><h2>No flashcards yet</h2><p class="muted prose">Each lesson turns its words, characters and grammar into flashcards. Start lesson 1 from Home.</p><a class="btn btn-primary" href="#/" style={{ alignSelf: 'flex-start' }}>Go to Home</a></div>
      ) : (
        <div class="review-grid">
          {[
            { k: 'w', name: 'Words', icon: BookOpenText, note: 'Reading, listening and speaking rotate on each review.' },
            { k: 'c', name: 'Characters', icon: PenLine, note: 'Write each from its meaning and sound.' },
            { k: 'g', name: 'Grammar', icon: Puzzle, note: 'Fill-in and word-order drills.' },
          ].map((g) => (
            <section class="panel stack gap-3">
              <div class="row gap-2"><g.icon size={20} strokeWidth={1.75} aria-hidden="true" class="skill-icon" /><h3>{g.name}</h3></div>
              <p class="num" style={{ fontSize: 'var(--fs-24)', fontWeight: 600 }}>{fmt(by(g.k))} <span class="small muted" style={{ fontWeight: 400 }}>due</span></p>
              <p class="small faint">{g.note}</p>
              <button class="btn btn-secondary btn-sm" aria-disabled={!by(g.k)} onClick={() => by(g.k) ? start((id) => id[0] === g.k, `${g.name} review`) : ctx.toast(`No ${g.name.toLowerCase()} due right now.`)}>Review {g.name.toLowerCase()}</button>
            </section>
          ))}
          <a class="panel stack gap-3 mistakes-card" href="#/mistakes">
            <div class="row gap-2"><NotebookPen size={20} strokeWidth={1.75} aria-hidden="true" class="skill-icon" /><h3>Mistakes</h3></div>
            <p class="num" style={{ fontSize: 'var(--fs-24)', fontWeight: 600 }}>{fmt(mist)} <span class="small muted" style={{ fontWeight: 400 }}>to fix</span></p>
            <p class="small faint">What you keep getting wrong, drilled in the skill you missed.</p>
            <span class="btn btn-secondary btn-sm">Open notebook <ArrowRight size={16} aria-hidden="true" /></span>
          </a>
        </div>
      )}
      {cards.length > 0 && (
        <p class="small muted num" style={{ marginTop: 'var(--s-5)' }}><Layers size={14} aria-hidden="true" /> {fmt(cards.length)} cards in your deck · {fmt(learned)} graduated · about {fmt(Math.max(0, tomorrow))} more due by this time tomorrow</p>
      )}
    </div>
  );
}
