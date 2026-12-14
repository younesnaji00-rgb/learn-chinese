import { describe, it, expect } from 'vitest';
import { scoreSpeech, parseSyllable } from '../src/speech/score';

describe('parseSyllable', () => {
  it('splits initials/finals/tones', () => {
    expect(parseSyllable('zhang4')).toMatchObject({ ini: 'zh', fin: 'ang', tone: 4 });
    expect(parseSyllable('de5')).toMatchObject({ ini: 'd', fin: 'e', tone: 5 });
    expect(parseSyllable('xue2')).toMatchObject({ ini: 'x', fin: 've', tone: 2 });
    expect(parseSyllable('r5')).toMatchObject({ fin: 'er' });
  });
});

describe('scoreSpeech', () => {
  it('exact hanzi match is 100', () => {
    expect(scoreSpeech('电话', 'dian4 hua4', ['电话']).score).toBe(100);
  });
  it('accepts homophones', () => {
    const r = scoreSpeech('是', 'shi4', ['事']);
    expect(r.score).toBe(100);
    expect(r.exact).toBe(false);
  });
  it('penalises a wrong tone but keeps segments', () => {
    const r = scoreSpeech('买', 'mai3', ['卖']);
    expect(r.syllables[0]).toMatchObject({ initial: true, final: true, tone: false });
    expect(r.score).toBe(75);
  });
  it('flags a wrong initial', () => {
    const r = scoreSpeech('四', 'si4', ['是']);
    expect(r.syllables[0].initial).toBe(false);
    expect(r.score).toBeLessThan(80);
  });
  it('picks the best alternative', () => {
    expect(scoreSpeech('你好', 'ni3 hao3', ['李好', '你好']).score).toBe(100);
  });
  it('handles a dropped syllable', () => {
    const r = scoreSpeech('电视机', 'dian4 shi4 ji1', ['电视']);
    expect(r.syllables.map((s) => s.heard !== null)).toEqual([true, true, false]);
    expect(r.score).toBe(67);
  });
  it('neutral tone target accepts any tone', () => {
    expect(scoreSpeech('朋友', 'peng2 you5', ['朋友们'.slice(0, 2)]).score).toBe(100);
    expect(scoreSpeech('爸爸', 'ba4 ba5', ['八八']).syllables[1].tone).toBe(true);
  });
  it('empty input scores 0', () => {
    expect(scoreSpeech('好', 'hao3', ['']).score).toBe(0);
  });
});
