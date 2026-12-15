import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import data from '../src/content/components.json';
import { partsOf, type CompData } from '../src/ui/parts/Components';

const chars = JSON.parse(readFileSync(new URL('../public/data/chars.json', import.meta.url), 'utf8')) as Record<string, unknown>;
const d = data as unknown as CompData;

describe('character components', () => {
  it('every course character has a breakdown', () => {
    for (const c of Object.keys(chars)) expect(d.chars[c], c).toBeTruthy();
  });
  it('every part used has an English name', () => {
    for (const c of Object.keys(chars)) for (const p of partsOf(d, c)) expect(d.comps[p]?.m, `${c}: ${p}`).toBeTruthy();
  });
  it('knows meaning and sound parts', () => {
    expect(d.chars['妈']).toMatchObject({ t: 'sound', s: '女', f: '马' });
    expect(partsOf(d, '明')).toEqual(['日', '月']);
    expect(d.comps['氵'].m).toBe('water');
  });
});
