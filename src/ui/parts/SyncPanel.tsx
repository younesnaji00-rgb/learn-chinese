// Settings: learners on this device, and sync between devices through a private GitHub gist.
import { useEffect, useState } from 'preact/hooks';
import { RefreshCw, UserPlus, Trash2, Check, Link2, Cloud, CloudOff } from 'lucide-preact';
import { useApp } from '../store';
import type { Profile } from '../../core/store';
import { syncConfig, saveSyncConfig, findGist, remoteProfiles, downloadProfile, SyncError } from '../../core/sync';
import { initial } from '../screens/ProfilePicker';

const TOKEN_URL = 'https://github.com/settings/tokens/new?scopes=gist&description=HSK%20Sprint%20sync';

export function LearnersPanel() {
  const ctx = useApp();
  const [adding, setAdding] = useState('');
  const [editing, setEditing] = useState<{ id: string; name: string } | null>(null);
  const [confirmDel, setConfirmDel] = useState('');
  return (
    <section class="panel"><h2>Learners</h2>
      <p class="small muted prose" style={{ marginTop: 'var(--s-2)' }}>Everyone who uses this {innerWidth < 640 ? 'phone' : 'device'} gets their own progress. With more than one learner, the app asks who's learning when it opens.</p>
      <div style={{ marginTop: 'var(--s-3)' }}>
        {ctx.profiles.map((p) => (
          <div class="learner-row">
            <span class="avatar sm" aria-hidden="true">{initial(p.name)}</span>
            {editing?.id === p.id ? (
              <form class="row gap-2 grow" onSubmit={(e) => { e.preventDefault(); if (editing.name.trim()) void ctx.renameProfile(p.id, editing.name.trim()).then(() => setEditing(null)); }}>
                <input class="input grow" value={editing.name} onInput={(e) => setEditing({ id: p.id, name: (e.target as HTMLInputElement).value })} aria-label="Name" autoFocus maxLength={24} />
                <button class="btn btn-secondary btn-sm" type="submit"><Check size={16} aria-hidden="true" /> Save</button>
              </form>
            ) : (
              <>
                <span class="grow">{p.name}{p.id === ctx.profile.id && <span class="small faint"> · learning now</span>}</span>
                <button class="btn btn-ghost btn-sm" onClick={() => setEditing({ id: p.id, name: p.name })}>Rename</button>
                {p.id !== ctx.profile.id && <button class="btn btn-ghost btn-sm" onClick={() => ctx.switchProfile(p.id)}>Switch</button>}
                {p.id !== ctx.profile.id && (confirmDel === p.id
                  ? <button class="btn btn-danger btn-sm" onClick={() => { void ctx.removeProfile(p.id); setConfirmDel(''); }}>Delete {p.name}'s progress</button>
                  : <button class="icon-btn" onClick={() => setConfirmDel(p.id)} aria-label={`Remove ${p.name}`}><Trash2 size={18} aria-hidden="true" /></button>)}
              </>
            )}
          </div>
        ))}
      </div>
      <form class="row gap-2" style={{ marginTop: 'var(--s-3)' }} onSubmit={(e) => { e.preventDefault(); const n = adding.trim(); if (n) void ctx.addProfile(n).then(() => { setAdding(''); ctx.toast(`${n} added. Switch to them from here or the start screen.`); }); }}>
        <input class="input grow" placeholder="Name of another learner" value={adding} onInput={(e) => setAdding((e.target as HTMLInputElement).value)} maxLength={24} aria-label="New learner's name" />
        <button class="btn btn-secondary" type="submit" aria-disabled={!adding.trim()}><UserPlus size={18} aria-hidden="true" /> Add</button>
      </form>
    </section>
  );
}

export function SyncPanel() {
  const ctx = useApp();
  const [conf, setConf] = useState(syncConfig());
  const [token, setToken] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState('');
  const [remote, setRemote] = useState<Profile[]>([]);
  const local = new Set(ctx.profiles.map((p) => p.id));
  const others = remote.filter((p) => !local.has(p.id));

  const refreshRemote = async (c = conf) => { if (c?.gistId) setRemote(await remoteProfiles(c).catch(() => [])); };
  useEffect(() => { void refreshRemote(); }, [conf?.gistId, ctx.profiles.length]);

  const connect = async () => {
    const t = token.trim();
    if (!t) return;
    setBusy(true); setMsg('');
    try {
      const gistId = await findGist(t);
      const c = { token: t, gistId };
      saveSyncConfig(c); setConf(c); setToken('');
      await refreshRemote(c);
      setMsg(gistId ? 'Connected. Your sync file was found. If one of the learners below is you on another device, link them.' : 'Connected. Your progress will be uploaded now.');
      if (!gistId) { setMsg(await ctx.syncNow()); setConf(syncConfig()); }
    } catch (e) { setMsg(e instanceof SyncError ? e.message : 'Could not connect.'); }
    setBusy(false);
  };
  const syncNow = async () => { setBusy(true); setMsg(await ctx.syncNow()); setConf(syncConfig()); await refreshRemote(syncConfig()); setBusy(false); };
  const link = async (remoteP: Profile, localId: string) => {
    setBusy(true);
    if (localId === '__new') {
      const st = await downloadProfile(conf!, remoteP.id);
      await ctx.addProfile(remoteP.name, st ? { id: remoteP.id, state: st } : undefined);
      setMsg(`${remoteP.name} was added to this device.`);
    } else {
      await ctx.linkProfile(localId, remoteP);
      setMsg(`Linked. ${remoteP.name}'s progress from both devices is merged.`);
    }
    setBusy(false);
  };

  return (
    <section class="panel"><h2>Sync between devices</h2>
      {!conf ? (
        <div class="stack gap-3" style={{ marginTop: 'var(--s-2)' }}>
          <p class="small muted prose">Keep your phone and tablet in step. Progress is stored in a private file (a "secret gist") in your GitHub account; each learner has their own file, so nobody overwrites anybody.</p>
          <ol class="small prose steps">
            <li><a href={TOKEN_URL} target="_blank" rel="noopener">Create a GitHub token</a> with only the <strong>gist</strong> permission. Choose "No expiration" or a long one.</li>
            <li>Paste it here, on each device you use. The token stays on this device.</li>
          </ol>
          <form class="row gap-2 wrap" onSubmit={(e) => { e.preventDefault(); void connect(); }}>
            <input class="input grow" type="password" placeholder="ghp_… or github_pat_…" value={token} onInput={(e) => setToken((e.target as HTMLInputElement).value)} aria-label="GitHub token" autoComplete="off" />
            <button class="btn btn-primary" type="submit" aria-disabled={busy || !token.trim()}><Cloud size={18} aria-hidden="true" /> {busy ? 'Connecting…' : 'Connect'}</button>
          </form>
        </div>
      ) : (
        <div class="stack gap-3" style={{ marginTop: 'var(--s-2)' }}>
          <p class="small muted">Connected. {conf.last ? `Last synced ${new Date(conf.last).toLocaleString()}.` : 'Not synced yet.'} Syncs when you open the app, after each session and when you leave it.</p>
          <div class="row gap-2 wrap">
            <button class="btn btn-secondary" onClick={() => void syncNow()} aria-disabled={busy || ctx.syncing}><RefreshCw size={18} aria-hidden="true" class={busy || ctx.syncing ? 'spin' : ''} /> Sync now</button>
            <button class="btn btn-ghost" onClick={() => { saveSyncConfig(null); setConf(null); setRemote([]); setMsg('Disconnected. Your progress stays on this device; the sync file stays in your GitHub account.'); }}><CloudOff size={18} aria-hidden="true" /> Disconnect</button>
          </div>
          {others.length > 0 && (
            <div class="stack gap-2">
              <span class="eyebrow">In your sync file but not on this device</span>
              {others.map((p) => (
                <div class="learner-row">
                  <span class="avatar sm" aria-hidden="true">{initial(p.name)}</span>
                  <span class="grow">{p.name}</span>
                  <label class="sr-only" for={`lk-${p.id}`}>What to do with {p.name}</label>
                  <select id={`lk-${p.id}`} class="input" onChange={(e) => { const v = (e.target as HTMLSelectElement).value; if (v) void link(p, v); }} aria-disabled={busy}>
                    <option value="">Choose…</option>
                    {ctx.profiles.map((l) => <option value={l.id}>Same person as {l.name} here</option>)}
                    <option value="__new">Add {p.name} to this device</option>
                  </select>
                  <Link2 size={16} aria-hidden="true" class="faint" />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      {msg && <p class="small" role="status" style={{ marginTop: 'var(--s-3)' }}>{msg}</p>}
    </section>
  );
}
