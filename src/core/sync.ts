// Sync progress between devices through one private GitHub gist (no server of our own).
// The gist holds a profile list plus one file per learner, so two people never overwrite each other.
import type { AppState, Profile } from './store';
import { mergeStates, fingerprint } from './merge';

const API = 'https://api.github.com';
const DESC = 'HSK Sprint sync (private progress backup)';
const LIST_FILE = 'hsk-sprint-profiles.json';
const fileOf = (id: string) => `hsk-sprint-${id}.json`;
const CONF_KEY = 'hsk-sprint-sync';

export interface SyncConfig { token: string; gistId?: string; last?: number }

export function syncConfig(): SyncConfig | null {
  try { const c = JSON.parse(localStorage.getItem(CONF_KEY) ?? 'null'); return c?.token ? c : null; } catch { return null; }
}
export function saveSyncConfig(c: SyncConfig | null) {
  if (c) localStorage.setItem(CONF_KEY, JSON.stringify(c)); else localStorage.removeItem(CONF_KEY);
}

export class SyncError extends Error { constructor(msg: string, public status = 0) { super(msg); } }

async function gh(token: string, path: string, init: RequestInit = {}) {
  let r: Response;
  try {
    r = await fetch(`${API}${path}`, { ...init, cache: 'no-store', headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`, 'X-GitHub-Api-Version': '2022-11-28', ...(init.body ? { 'Content-Type': 'application/json' } : {}) } });
  } catch { throw new SyncError('No connection to GitHub.'); }
  if (r.status === 401) throw new SyncError('GitHub refused the token. Check it hasn\'t expired and has the "gist" permission.', 401);
  if (r.status === 404) throw new SyncError('Sync file not found on GitHub.', 404);
  if (!r.ok) throw new SyncError(`GitHub error ${r.status}.`, r.status);
  return r.json();
}

interface GistFile { content?: string; truncated?: boolean; raw_url?: string }
interface Gist { id: string; description: string; files: Record<string, GistFile> }

async function fileText(f: GistFile | undefined): Promise<string | null> {
  if (!f) return null;
  if (!f.truncated && f.content != null) return f.content;
  if (!f.raw_url) return null;
  const r = await fetch(f.raw_url, { cache: 'no-store' }).catch(() => null);
  return r?.ok ? r.text() : null;
}

/** Find this account's sync gist (or none yet). Also checks the token works. */
export async function findGist(token: string): Promise<string | undefined> {
  for (let page = 1; page <= 5; page++) {
    const list = (await gh(token, `/gists?per_page=100&page=${page}`)) as Gist[];
    const g = list.find((x) => x.description === DESC);
    if (g) return g.id;
    if (list.length < 100) return undefined;
  }
  return undefined;
}

export async function getGist(c: SyncConfig): Promise<Gist | null> {
  if (!c.gistId) return null;
  try { return (await gh(c.token, `/gists/${c.gistId}`)) as Gist; } catch (e) { if (e instanceof SyncError && e.status === 404) return null; throw e; }
}

export async function remoteProfiles(c: SyncConfig): Promise<Profile[]> {
  const g = await getGist(c);
  const t = await fileText(g?.files[LIST_FILE]);
  return t ? (JSON.parse(t) as Profile[]) : [];
}

async function writeFiles(c: SyncConfig, files: Record<string, string>): Promise<SyncConfig> {
  const body = { files: Object.fromEntries(Object.entries(files).map(([k, v]) => [k, { content: v }])) };
  if (!c.gistId) {
    const g = (await gh(c.token, '/gists', { method: 'POST', body: JSON.stringify({ description: DESC, public: false, ...body }) })) as Gist;
    return { ...c, gistId: g.id };
  }
  await gh(c.token, `/gists/${c.gistId}`, { method: 'PATCH', body: JSON.stringify(body) });
  return c;
}

/**
 * Two-way sync of one learner: download their file, merge with this device, upload if anything new.
 * Also keeps the gist's profile list up to date. Returns the merged state and the (possibly new) config.
 */
export async function syncProfile(c: SyncConfig, profile: Profile, local: AppState, allLocal: Profile[]): Promise<{ state: AppState; config: SyncConfig; changed: boolean }> {
  const g = await getGist(c);
  const remoteText = await fileText(g?.files[fileOf(profile.id)]);
  const remote = remoteText ? (JSON.parse(remoteText) as AppState) : null;
  const merged = remote ? mergeStates(local, remote) : local;
  const files: Record<string, string> = {};
  if (!remote || fingerprint(merged) !== fingerprint(remote)) files[fileOf(profile.id)] = JSON.stringify(merged);
  // profile list: union of what's there and this device's learners
  const listText = await fileText(g?.files[LIST_FILE]);
  const list = listText ? (JSON.parse(listText) as Profile[]) : [];
  const byId = new Map(list.map((p) => [p.id, p]));
  let listChanged = !listText;
  for (const p of allLocal) if (byId.get(p.id)?.name !== p.name) { byId.set(p.id, p); listChanged = true; }
  if (listChanged) files[LIST_FILE] = JSON.stringify([...byId.values()]);
  let config = c;
  if (Object.keys(files).length) config = await writeFiles(c, files);
  config = { ...config, last: Date.now() };
  return { state: merged, config, changed: !!remote && fingerprint(merged) !== fingerprint(local) };
}

/** Fetch one learner's progress from the gist (to add them to this device). */
export async function downloadProfile(c: SyncConfig, id: string): Promise<AppState | null> {
  const g = await getGist(c);
  const t = await fileText(g?.files[fileOf(id)]);
  return t ? (JSON.parse(t) as AppState) : null;
}
