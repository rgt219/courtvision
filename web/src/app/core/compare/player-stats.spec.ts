import { compareQuery, parseId } from './player-stats';

describe('compareQuery', () => {
  it('names both players and their seasons', () => {
    expect(compareQuery(115, 2012, 2544, 1990)).toEqual({
      p1: 115,
      s1: 2012,
      p2: 2544,
      s2: 1990,
    });
  });

  it('leaves out what is empty', () => {
    expect(compareQuery(115, 2026)).toEqual({ p1: 115, s1: 2026 });
    expect(compareQuery(null, null, 2544, 1990)).toEqual({ p2: 2544, s2: 1990 });
  });
});

describe('parseId', () => {
  it('reads a whole number above 0, and nothing else', () => {
    expect(parseId('115')).toBe(115);
    expect(parseId(undefined)).toBeNull();
    expect(parseId('')).toBeNull();
    expect(parseId('0')).toBeNull();
    expect(parseId('-3')).toBeNull();
    expect(parseId('lebron')).toBeNull();
    expect(parseId('1.5')).toBeNull();
  });
});
