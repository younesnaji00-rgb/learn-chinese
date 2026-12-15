import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import { Home as HomeIcon, Layers, BookOpen, ChartColumn, Settings as Cog } from 'lucide-preact';
import { registerSW } from 'virtual:pwa-register';
import { loadCourse } from '../core/course';
import { loadState, saveState, flushState, loadProfiles, saveProfiles, deleteProfileData, writeState, newProfileId, defaultState, type AppState, type ProfileList } from '../core/store';
import { mergeStates } from '../core/merge';
import { syncConfig, saveSyncConfig, syncProfile, downloadProfile, SyncError } from '../core/sync';
import { ProfilePicker } from './screens/ProfilePicker';
import { setRetention } from '../core/srs';
import { dueCount, type SessionSpec } from '../core/session';
import type { Course } from '../core/types';
import type { TestResult } from '../core/testBuilder';
import { AppCtx, navigate, type Ctx } from './store';
import { Home } from './screens/Home';
import { Level } from './screens/Level';
import { Copybook } from './screens/Copybook';
import { Review } from './screens/Review';
import { Mistakes } from './screens/Mistakes';
import { Library } from './screens/Library';
import { Progress } from './screens/Progress';
import { Settings } from './screens/Settings';
import { Session } from './screens/Session';
import { Results } from './screens/Results';

function useHash() {
  const [hash, setHash] = useState(location.hash.slice(1) || '/');
  useEffect(() => {
    const on = () => setHash(location.hash.slice(1) || '/');
    addEventListener('hashchange', on);
    return () => removeEventListener('hashchange', on);
  }, []);
  return hash;
}

interface Toast { id: number; msg: string; action?: { label: string; run: () => void } }

export function App() {
  const [course, setCourse] = useState<Course | null>(null);
  const [state, setState] = useState<AppState | null>(null);
  const [error, setError] = useState('');
  const [session, setSession] = useState<{ spec: SessionSpec; back: string } | null>(null);
  const [result, setResult] = useState<{ r: TestResult; back: string; prev?: TestResult; best?: TestResult } | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const route = useHash();
  const mainRef = useRef<HTMLElement>(null);

  const [profiles, setProfiles] = useState<ProfileList | null>(null);
  const [picking, setPicking] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const stateRef = useRef<AppState | null>(null);
  stateRef.current = state;
  const profilesRef = useRef<ProfileList | null>(null);
  profilesRef.current = profiles;

  const open = async (list: ProfileList, id: string) => {
    const s = await loadState(id);
    const next = { ...list, active: id };
    await saveProfiles(next);
    setProfiles(next); setState(s); setRetention(s.settings.retention); setPicking(false);
    void runSync(next, s, true);
  };

  /** Two-way sync of the active learner (if this device is connected). Returns a message for the UI. */
  const runSync = async (list = profilesRef.current, cur = stateRef.current, quiet = false): Promise<string> => {
    const conf = syncConfig();
    if (!conf || !list || !cur) return 'Sync is not set up on this device.';
    const profile = list.list.find((p) => p.id === list.active)!;
    setSyncing(true);
    try {
      await flushState();
      const r = await syncProfile(conf, profile, cur, list.list);
      saveSyncConfig(r.config);
      if (r.changed && profilesRef.current?.active === profile.id) setState((s) => { const n = mergeStates(s!, r.state); saveState(n); return n; });
      return r.changed ? 'Synced: progress from your other device was added.' : 'Synced. Everything is up to date.';
    } catch (e) {
      const msg = e instanceof SyncError ? e.message : 'Sync failed.';
      if (!quiet) return msg;
      return msg;
    } finally { setSyncing(false); }
  };

  useEffect(() => {
    Promise.all([loadCourse(), loadProfiles()]).then(async ([c, list]) => {
      setCourse(c); setProfiles(list);
      if (list.list.length > 1) setPicking(true); // shared device: ask who's learning
      else await open(list, list.active);
    }).catch((e) => setError(String(e?.message ?? e)));
    registerSW({ immediate: true });
    const save = () => { void flushState(); if (document.visibilityState === 'hidden' && syncConfig()) void runSync(undefined, undefined, true); };
    addEventListener('pagehide', save);
    document.addEventListener('visibilitychange', save);
    return () => { removeEventListener('pagehide', save); document.removeEventListener('visibilitychange', save); };
  }, []);

  // theme: follow the system unless set in Settings
  const theme = state?.settings.theme ?? 'system';
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const t = theme === 'system' ? (mq.matches ? 'dark' : 'light') : theme;
      document.documentElement.dataset.theme = t;
      document.querySelector('meta[name="theme-color"]')?.setAttribute('content', t === 'dark' ? '#1c1a17' : '#fbf9f5');
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [theme]);

  useEffect(() => { mainRef.current?.scrollTo(0, 0); }, [route]);

  const ctx = useMemo<Ctx | null>(() => {
    if (!course || !state) return null;
    const list = profiles!;
    return {
      course, state,
      profile: list.list.find((p) => p.id === list.active)!,
      profiles: list.list,
      syncing,
      switchProfile: (id) => { void flushState().then(() => open(list, id)); },
      pickLearner: () => { void flushState().then(() => setPicking(true)); },
      addProfile: async (name, from) => {
        const id = from?.id ?? newProfileId();
        const next = { active: list.active, list: [...list.list.filter((p) => p.id !== id), { id, name }] };
        await writeState(id, from?.state ?? defaultState());
        await saveProfiles(next); setProfiles(next);
        return id;
      },
      renameProfile: async (id, name) => { const next = { ...list, list: list.list.map((p) => (p.id === id ? { ...p, name } : p)) }; await saveProfiles(next); setProfiles(next); },
      removeProfile: async (id) => {
        if (id === list.active || list.list.length < 2) return;
        const next = { ...list, list: list.list.filter((p) => p.id !== id) };
        await deleteProfileData(id); await saveProfiles(next); setProfiles(next);
      },
      /** Re-key this learner to an id from the sync file (same person on another device), then merge. */
      linkProfile: async (localId, remote) => {
        await flushState();
        const local = localId === list.active ? stateRef.current! : await loadState(localId);
        const conf = syncConfig();
        const theirs = conf ? await downloadProfile(conf, remote.id) : null;
        const merged = theirs ? mergeStates(local, theirs) : local;
        await writeState(remote.id, merged);
        if (remote.id !== localId) await deleteProfileData(localId);
        const next = { active: list.active === localId ? remote.id : list.active, list: list.list.filter((p) => p.id !== localId && p.id !== remote.id).concat({ id: remote.id, name: remote.name }) };
        await saveProfiles(next);
        await open(next, next.active);
      },
      syncNow: () => runSync(),
      now: () => Date.now(),
      update: (fn) => setState((s) => { const n = fn(s!); saveState(n); return n; }),
      run: (spec, back = location.hash.slice(1) || '/') => { setResult(null); setSession({ spec, back }); },
      toast: (msg, action) => {
        const id = Math.random();
        setToasts((t) => [...t.slice(-2), { id, msg, action }]);
        setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), action ? 7000 : 4000);
      },
    };
  }, [course, state, profiles, syncing]);

  if (error) return (
    <div class="page stack gap-4">
      <h1>Couldn't load the course</h1>
      <p class="muted prose">{error}. Check your connection and reload. Once loaded, the app works offline.</p>
      <button class="btn btn-primary" onClick={() => location.reload()}>Reload</button>
    </div>
  );
  if (picking && course && profiles) return <ProfilePicker profiles={profiles.list} onPick={(id) => void open(profiles, id)} />;
  if (!ctx) return <Loading />;

  if (session) return (
    <AppCtx.Provider value={ctx}>
      <Session spec={session.spec} onExit={(r) => {
        const back = session.back;
        setSession(null);
        if (syncConfig()) setTimeout(() => void runSync(undefined, undefined, true), 1500);
        if (r) {
          const same = ctx.state.tests.filter((t) => t.kind === r.kind && t.level === r.level && t.skill === r.skill && t.date < r.date);
          setResult({ r, back, prev: same[same.length - 1], best: same.reduce<TestResult | undefined>((b, t) => (!b || t.score > b.score ? t : b), undefined) });
        } else navigate(back);
      }} />
      <Toasts toasts={toasts} />
    </AppCtx.Provider>
  );
  if (result) return (
    <AppCtx.Provider value={ctx}>
      <Results result={result.r} prev={result.prev} best={result.best} onDone={() => { const b = result.back; setResult(null); navigate(b); }} />
    </AppCtx.Provider>
  );

  const due = dueCount(ctx.state.deck, Date.now());
  const [, top, arg] = route.split('/');
  const nav = [
    { path: '/', label: 'Home', icon: HomeIcon, match: top === '' || top === 'level' || top === 'copybook' },
    { path: '/review', label: 'Review', icon: Layers, match: top === 'review' || top === 'mistakes', badge: due },
    { path: '/library', label: 'Library', icon: BookOpen, match: top === 'library' },
    { path: '/progress', label: 'Progress', icon: ChartColumn, match: top === 'progress' },
  ];
  return (
    <AppCtx.Provider value={ctx}>
      <div class="shell">
        <nav class="rail" aria-label="Main">
          <div class="brand han" aria-hidden="true">汉</div>
          {nav.map((n) => (
            <a href={`#${n.path}`} aria-current={n.match ? 'page' : undefined}>
              <n.icon size={22} strokeWidth={1.75} aria-hidden="true" />
              {n.label}
              {n.badge ? <span class="badge count" aria-label={`${n.badge} due`}>{n.badge > 99 ? '99+' : n.badge}</span> : null}
            </a>
          ))}
          <div class="spacer" />
          <a href="#/settings" aria-current={top === 'settings' ? 'page' : undefined}>
            <Cog size={22} strokeWidth={1.75} aria-hidden="true" />Settings
          </a>
        </nav>
        <main class="main" ref={mainRef}>
          {top === 'level' ? <Level level={+arg} /> :
            top === 'copybook' ? <Copybook level={+arg} /> :
            top === 'review' ? <Review /> :
            top === 'mistakes' ? <Mistakes /> :
            top === 'library' ? <Library /> :
            top === 'progress' ? <Progress /> :
            top === 'settings' ? <Settings /> : <Home />}
        </main>
      </div>
      <Toasts toasts={toasts} />
    </AppCtx.Provider>
  );
}

function Toasts({ toasts }: { toasts: Toast[] }) {
  return (
    <div class="toasts" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div class="toast" key={t.id}>
          <span class="grow">{t.msg}</span>
          {t.action && <button class="btn btn-ghost btn-sm" style={{ color: 'inherit' }} onClick={t.action.run}>{t.action.label}</button>}
        </div>
      ))}
    </div>
  );
}

function Loading() {
  const [show, setShow] = useState(false);
  useEffect(() => { const t = setTimeout(() => setShow(true), 300); return () => clearTimeout(t); }, []);
  if (!show) return null;
  return (
    <div class="shell">
      <nav class="rail" />
      <main class="main"><div class="page stack gap-5">
        <div class="skeleton" style={{ height: '40px', width: '280px' }} />
        <div class="row gap-5"><div class="skeleton" style={{ height: '320px', width: '380px' }} /><div class="skeleton grow" style={{ height: '320px' }} /></div>
      </div></main>
    </div>
  );
}
