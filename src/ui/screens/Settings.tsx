import { useEffect, useRef, useState } from 'preact/hooks';
import { Download, Upload, Volume2 } from 'lucide-preact';
import { useApp } from '../store';
import { defaultState, exportBackup, importBackup, flushState, type Settings as S } from '../../core/store';
import { setRetention } from '../../core/srs';
import { hasWebSpeech, offlineModelCached, offlineModelUrl, loadOfflineModel } from '../../speech/recognizer';
import { hasChineseVoice, speak } from '../../speech/tts';
import { WritingPad } from '../parts/WritingPad';
import { LearnersPanel, SyncPanel } from '../parts/SyncPanel';
import { useCharData } from '../ex/write';
import { planInfo, dateLabel } from '../plan';
import { EXAM_BUFFER_DAYS } from '../../core/schedule';

export function Settings() {
  const ctx = useApp();
  const { state, update } = ctx;
  const s = state.settings;
  const set = <K extends keyof S>(k: K, v: S[K]) => update((st) => ({ ...st, settings: { ...st.settings, [k]: v } }));
  const [voice, setVoice] = useState<boolean | null>(null);
  const [model, setModel] = useState<'unknown' | 'missing' | 'downloading' | 'ready' | 'error'>('unknown');
  const [confirm, setConfirm] = useState('');
  const file = useRef<HTMLInputElement>(null);
  useEffect(() => { hasChineseVoice().then(setVoice); offlineModelCached().then((c) => setModel(c ? 'ready' : 'missing')).catch(() => setModel('missing')); }, []);

  const downloadModel = async () => {
    setModel('downloading');
    try {
      const res = await fetch(offlineModelUrl());
      if (!res.ok) throw new Error(String(res.status));
      if ((res.headers.get('content-type') ?? '').includes('html')) throw new Error('missing');
      // store it in the same cache the service worker serves it from, even if the worker isn't active yet
      if ('caches' in globalThis) await (await caches.open('vosk-model')).put(new URL(offlineModelUrl(), location.href).href, res);
      else await res.arrayBuffer();
      await loadOfflineModel();
      setModel('ready');
      ctx.toast('Offline speech model ready. Speaking practice now works without internet.');
    } catch { setModel('error'); }
  };
  const doExport = () => {
    const url = URL.createObjectURL(exportBackup(state));
    const a = document.createElement('a');
    a.href = url; a.download = `hsk-sprint-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };
  const doImport = async (f: File) => {
    try {
      const n = await importBackup(f);
      update(() => n); await flushState();
      ctx.toast(`Backup restored: ${n.lessonsDone} lessons, ${Object.keys(n.deck).length} cards.`);
    } catch (e) { ctx.toast((e as Error).message); }
  };

  return (
    <div class="page settings">
      <header class="page-head"><h1>Settings</h1></header>

      <section class="panel"><h2>Plan</h2>
        <div class="setting"><div class="grow"><label class="label" for="start">Course start date</label><p>Lesson 1 was day 1. Moving it changes how far ahead or behind you are, not your progress.</p></div>
          <input id="start" class="input" type="date" value={s.startDate} onChange={(e) => set('startDate', (e.target as HTMLInputElement).value)} /></div>
        <div class="setting"><div class="grow"><label class="label" for="cap">Most reviews per session</label><p>Cards past this wait until the next session.</p></div>
          <select id="cap" class="input" value={s.maxReviews} onChange={(e) => set('maxReviews', +(e.target as HTMLSelectElement).value)}>{[100, 150, 250, 400, 0].map((v) => <option value={v}>{v || 'No limit'}</option>)}</select></div>
        <div class="setting"><div class="grow"><label class="label" for="ret">Target recall</label><p>Higher means more reviews and better memory. 90% suits a fast pace.</p></div>
          <select id="ret" class="input" value={s.retention} onChange={(e) => { const v = +(e.target as HTMLSelectElement).value; set('retention', v); setRetention(v); }}>{[0.85, 0.9, 0.93, 0.95].map((v) => <option value={v}>{Math.round(v * 100)}%</option>)}</select></div>
      </section>

      <ExamDates />

      <section class="panel"><h2>Speech</h2>
        <Toggle id="speaking" label="Speaking exercises" note="Say words aloud and get them checked. Turn off when you can't talk." checked={s.speaking} onChange={(v) => set('speaking', v)} />
        <Toggle id="listening" label="Listening exercises" note="Audio questions. Turn off without headphones in quiet places." checked={s.listening} onChange={(v) => set('listening', v)} />
        <div class="setting"><div class="grow"><label class="label" for="eng">Recognition</label>
          <p>{hasWebSpeech() ? 'Online uses Google speech in Chrome (most accurate). Offline works anywhere, also without Google services.' : 'This browser has no built-in recognition, so the offline model is used.'}</p></div>
          <select id="eng" class="input" value={s.engine} onChange={(e) => set('engine', (e.target as HTMLSelectElement).value as S['engine'])}>
            <option value="auto">Automatic</option><option value="google">Online (Google)</option><option value="offline">Offline</option></select></div>
        <div class="setting"><div class="grow"><span class="label">Offline speech model</span>
          <p>{model === 'ready' ? 'Downloaded. Speaking works without internet.' : model === 'downloading' ? 'Downloading about 42 MB…' : model === 'error' ? 'Download failed. Check your connection and try again.' : 'About 42 MB, downloaded once. Needed if Google speech isn\'t available.'}</p></div>
          {model !== 'ready' && <button class="btn btn-secondary btn-sm" onClick={downloadModel} aria-disabled={model === 'downloading'}><Download size={16} aria-hidden="true" /> {model === 'downloading' ? 'Downloading…' : 'Download'}</button>}</div>
        <Toggle id="tones" label="Tone checker" note="Analyses your pitch while you speak and shows your tone curves. An estimate." checked={s.toneCheck} onChange={(v) => set('toneCheck', v)} />
        <div class="setting"><div class="grow"><label class="label" for="rate">Voice speed</label>
          <p>{voice === false ? 'No Chinese voice found. Install one: Android Settings → Accessibility → Text-to-speech → Google → Install voice data → Chinese (Mandarin).' : 'Speed of the word audio.'}</p></div>
          <select id="rate" class="input" value={s.ttsRate} onChange={(e) => set('ttsRate', +(e.target as HTMLSelectElement).value)}>{[0.6, 0.75, 0.85, 1].map((v) => <option value={v}>{v === 1 ? 'Normal' : `${Math.round(v * 100)}%`}</option>)}</select>
          <button class="icon-btn" onClick={() => speak('你好，我们开始学习吧。', s.ttsRate)} aria-label="Test voice"><Volume2 size={20} aria-hidden="true" /></button></div>
      </section>

      <section class="panel"><h2>Display</h2>
        <div class="setting"><div class="grow"><label class="label" for="theme">Theme</label><p>System follows your device's dark mode.</p></div>
          <select id="theme" class="input" value={s.theme} onChange={(e) => set('theme', (e.target as HTMLSelectElement).value as S['theme'])}><option value="system">System</option><option value="light">Light</option><option value="dark">Dark</option></select></div>
        <Toggle id="tc" label="Tone colours" note="Colour hanzi and pinyin by tone: 1 teal, 2 green, 3 amber, 4 purple. Tone marks stay either way." checked={s.toneColors} onChange={(v) => set('toneColors', v)} />
      </section>

      <section class="panel"><h2>Writing</h2>
        <div class="setting"><div class="grow"><label class="label" for="grid">Practice grid</label><p>田字格 has a cross; 米字格 adds diagonals.</p></div>
          <select id="grid" class="input" value={s.grid} onChange={(e) => set('grid', (e.target as HTMLSelectElement).value as S['grid'])}><option value="tian">田字格</option><option value="mi">米字格</option></select></div>
        <div class="setting"><div class="grow"><label class="label" for="ink">Ink</label><p>Brush varies more and tapers stroke ends; pen is even.</p></div>
          <select id="ink" class="input" value={s.ink} onChange={(e) => set('ink', (e.target as HTMLSelectElement).value as S['ink'])}><option value="brush">Brush</option><option value="pen">Pen</option></select></div>
        <div class="setting"><div class="grow"><label class="label" for="pres">Pressure</label><p>Stylus: how much pressure changes the line. Finger: uses contact size and speed, since most phones don't report finger pressure.</p></div>
          <select id="pres" class="input" value={s.pressure} onChange={(e) => set('pressure', +(e.target as HTMLSelectElement).value as S['pressure'])}><option value={0}>Off</option><option value={1}>Gentle</option><option value={2}>Normal</option><option value={3}>Strong</option></select></div>
        <Toggle id="typing" label="Typing practice" note="Some flashcards ask you to type the Chinese with pinyin, as in the computer-based HSK exam." checked={s.typing ?? true} onChange={(v) => set('typing', v)} />
        <Toggle id="stylus" label="Stylus only" note="Ignore fingers and palms on the writing pad. (Once you use a pen on a card, touches are ignored for that card anyway.)" checked={s.stylusOnly} onChange={(v) => set('stylusOnly', v)} />
        <InkTry />
      </section>

      <LearnersPanel />
      <SyncPanel />

      <section class="panel"><h2>Backup</h2>
        <p class="small muted prose" style={{ marginTop: 'var(--s-2)' }}>A backup file of {ctx.profile.name}'s progress. Useful even with sync: clearing Chrome's data erases everything on this device.</p>
        <div class="row gap-3 wrap" style={{ marginTop: 'var(--s-4)' }}>
          <button class="btn btn-secondary" onClick={doExport}><Download size={18} aria-hidden="true" /> Export backup</button>
          <button class="btn btn-secondary" onClick={() => file.current?.click()}><Upload size={18} aria-hidden="true" /> Restore from file</button>
          <input ref={file} type="file" accept="application/json,.json" hidden onChange={(e) => { const f = (e.target as HTMLInputElement).files?.[0]; if (f) doImport(f); }} />
        </div>
      </section>

      <section class="panel danger-zone"><h2>Reset progress</h2>
        <p class="small muted prose" style={{ marginTop: 'var(--s-2)' }}>Deletes every card, lesson and test result on this device. Export a backup first. Type <strong>reset</strong> to confirm.</p>
        <div class="row gap-3 wrap" style={{ marginTop: 'var(--s-4)' }}>
          <input class="input" value={confirm} onInput={(e) => setConfirm((e.target as HTMLInputElement).value)} aria-label="Type reset to confirm" placeholder="reset" />
          <button class="btn btn-danger" aria-disabled={confirm !== 'reset'} onClick={() => { if (confirm !== 'reset') return; update((st) => ({ ...defaultState(), settings: st.settings })); setConfirm(''); ctx.toast('Progress reset.'); }}>Reset all progress</button>
        </div>
      </section>

      <section class="credits small muted prose">
        <h2 style={{ color: 'var(--text)' }}>About</h2>
        <p>Vocabulary and levels: the 2025 HSK exam syllabus (新版HSK考试大纲) via hsk3.1-syllabus (MIT). Characters per level: @leonsilicon/hsk3.1. Meanings: CC-CEDICT (CC BY-SA 4.0). Example sentences and their audio: hsk-sentences-audio by no7z (CC BY-SA 4.0). Stroke data: Make Me a Hanzi / hanzi-writer-data (Arphic Public License). Character components: Make Me a Hanzi dictionary (LGPL-3.0, from Unihan and CJKlib). Stroke animation: Hanzi Writer (MIT). Pinyin: pinyin-pro (MIT). Scheduling: FSRS via ts-fsrs (MIT). Offline speech: Vosk (Apache-2.0). Grammar notes and drills written for this app.</p>
      </section>
    </div>
  );
}

/** Optional exam date per level: the plan paces each level to finish 3 weeks before. */
function ExamDates() {
  const ctx = useApp();
  const exams = ctx.state.settings.exams ?? {};
  const info = planInfo(ctx);
  const setExam = (lv: number, v: string) => ctx.update((st) => ({ ...st, settings: {
    ...st.settings, exams: { ...(st.settings.exams ?? {}), [lv]: v || undefined },
    examFrom: { ...(st.settings.examFrom ?? {}), [lv]: v ? [info.today, st.lessonsDone] : undefined },
  } }));
  const note = (lv: number) => {
    const e = info.exams.find((x) => x.level === lv);
    if (!e) return 'No date: normal pace.';
    if (e.status === 'done') return 'All its lessons are done. Revise and take level tests.';
    if (e.status === 'late') return `Too close to finish all lessons first (${e.left} left). Do what you can, then focus on level tests.`;
    const per = e.perDay < 1 ? `${Math.round(e.perDay * 6 * 10) / 10} a week` : `${Math.round(e.perDay * 10) / 10} a day`;
    return `${e.left} lessons by ${dateLabel(e.finishBy)}: about ${per}.${e.status === 'tight' ? ' That is a lot: consider a later date.' : ''}`;
  };
  return (
    <section class="panel"><h2>Exam dates</h2>
      <p class="small muted prose" style={{ marginBottom: 'var(--s-3)' }}>Booked an HSK exam? Add its date and the plan paces that level to be finished {EXAM_BUFFER_DAYS / 7} weeks before, leaving time to revise and take level tests.</p>
      {[1, 2, 3, 4, 5].map((lv) => {
        const e = info.exams.find((x) => x.level === lv);
        return (
          <div class="setting">
            <div class="grow"><label class="label" for={`exam-${lv}`}>HSK {lv}</label>
              <p class={e?.status === 'tight' || e?.status === 'late' ? 'warn-text' : ''}>{note(lv)}</p></div>
            <div class="row gap-2">
              <input id={`exam-${lv}`} class="input" type="date" value={exams[lv] ?? ''} min={new Date().toISOString().slice(0, 10)} onChange={(ev) => setExam(lv, (ev.target as HTMLInputElement).value)} />
              {exams[lv] && <button class="btn btn-ghost btn-sm" onClick={() => setExam(lv, '')} aria-label={`Clear HSK ${lv} exam date`}>Clear</button>}
            </div>
          </div>
        );
      })}
    </section>
  );
}

function Toggle({ id, label, note, checked, onChange }: { id: string; label: string; note: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div class="setting">
      <div class="grow"><label class="label" for={id}>{label}</label><p>{note}</p></div>
      <input id={id} type="checkbox" role="switch" class="switch" checked={checked} onChange={(e) => onChange((e.target as HTMLInputElement).checked)} />
    </div>
  );
}

/** A small pad to try the ink settings on 永 (it has all eight basic strokes). */
function InkTry() {
  const { state } = useApp();
  const { data } = useCharData('永');
  const [k, setK] = useState(0);
  if (!data) return null;
  const st = state.settings;
  return (
    <div class="setting" style={{ alignItems: 'flex-start' }}>
      <div class="grow"><span class="label">Try it</span><p>Trace 永 to feel the ink. It starts over when you finish.</p></div>
      <WritingPad key={k} data={data} size={180} round="trace" settings={{ grid: st.grid, ink: st.ink, pressure: st.pressure, stylusOnly: st.stylusOnly }} onComplete={() => setTimeout(() => setK((x) => x + 1), 900)} />
    </div>
  );
}
