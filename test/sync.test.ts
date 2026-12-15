import { describe, it, expect, vi, beforeEach } from 'vitest';
import { syncProfile, remoteProfiles, findGist, type SyncConfig } from '../src/core/sync';
import { defaultState } from '../src/core/store';
import { introduce, review, Rating } from '../src/core/srs';

// A tiny fake of the GitHub gists API.
let gists: Record<string, { id: string; description: string; files: Record<string, { content: string }> }>;
beforeEach(() => {
  gists = {};
  vi.stubGlobal('fetch', async (url: string, init: RequestInit = {}) => {
    const u = new URL(url), m = init.method ?? 'GET';
    const json = (b: unknown, status = 200) => ({ ok: status < 300, status, json: async () => b, text: async () => JSON.stringify(b) });
    if (u.pathname === '/gists' && m === 'GET') return json(Object.values(gists));
    if (u.pathname === '/gists' && m === 'POST') { const b = JSON.parse(init.body as string); const id = `g${Object.keys(gists).length + 1}`; gists[id] = { id, description: b.description, files: b.files }; return json(gists[id], 201); }
    const id = u.pathname.split('/')[2];
    if (!gists[id]) return json({}, 404);
    if (m === 'PATCH') { const b = JSON.parse(init.body as string); Object.assign(gists[id].files, b.files); return json(gists[id]); }
    return json(gists[id]);
  });
});

const T0 = Date.UTC(2026, 11, 14, 8);
describe('sync through a gist', () => {
  it('two devices of one learner end up with the same progress; another learner stays separate', async () => {
    const me = { id: 'aaa', name: 'Younes' }, friend = { id: 'bbb', name: 'Sara' };
    const phone = { ...defaultState(), lessonsDone: 3, deck: review(introduce({}, ['w:1'], T0), 'w:1', Rating.Good, T0 + 1000) };
    const tablet = { ...defaultState(), lessonsDone: 1, deck: introduce({}, ['w:2'], T0) };
    let c: SyncConfig = { token: 't' };
    const r1 = await syncProfile(c, me, phone, [me]);
    c = r1.config;
    expect(c.gistId).toBeTruthy();
    expect(await findGist('t')).toBe(c.gistId);
    const r2 = await syncProfile(c, me, tablet, [me, friend]);
    expect(r2.changed).toBe(true);
    expect(r2.state.lessonsDone).toBe(3);
    expect(Object.keys(r2.state.deck).sort()).toEqual(['w:1', 'w:2']);
    const r3 = await syncProfile(c, me, phone, [me]);
    expect(Object.keys(r3.state.deck).sort()).toEqual(['w:1', 'w:2']);
    // the friend's file is separate and untouched by my syncs
    const fr = await syncProfile(c, friend, { ...defaultState(), lessonsDone: 7 }, [me, friend]);
    expect(fr.state.lessonsDone).toBe(7);
    const again = await syncProfile(c, me, r3.state, [me]);
    expect(again.state.lessonsDone).toBe(3);
    expect((await remoteProfiles(c)).map((p) => p.name).sort()).toEqual(['Sara', 'Younes']);
  });
});
