import {
  DEFAULT_SEASON,
  FIRST_SEASON,
  allSeasons,
  parseSeason,
  seasonLabel,
  seasonQuery,
  setDefaultSeason,
} from './season';

describe('season', () => {
  it('labels a season', () => {
    expect(seasonLabel(2026)).toBe('2026-27');
    expect(seasonLabel(2099)).toBe('2099-00');
  });

  it('lets the start-up code replace the guess, and importers see it', () => {
    const before = DEFAULT_SEASON;
    setDefaultSeason(2031);
    expect(DEFAULT_SEASON).toBe(2031);
    setDefaultSeason(before);
  });
});

describe('parseSeason', () => {
  it('reads a season from the URL', () => {
    expect(parseSeason('1985')).toBe(1985);
    expect(parseSeason(1979)).toBe(1979);
  });

  it('falls back to the current season for anything else', () => {
    for (const value of [undefined, null, '', 'abc', '1978', '1985.5', String(DEFAULT_SEASON + 1)]) {
      expect(parseSeason(value)).toBe(DEFAULT_SEASON);
    }
  });
});

describe('allSeasons', () => {
  it('runs from the current season back to 1979-80', () => {
    const seasons = allSeasons();
    expect(seasons[0]).toBe(DEFAULT_SEASON);
    expect(seasons.at(-1)).toBe(FIRST_SEASON);
    expect(seasons).toHaveLength(DEFAULT_SEASON - FIRST_SEASON + 1);
  });
});

describe('seasonQuery', () => {
  it('leaves the current season out of the URL', () => {
    expect(seasonQuery(DEFAULT_SEASON)).toBeNull();
    expect(seasonQuery(null)).toBeNull();
    expect(seasonQuery(1985)).toEqual({ season: 1985 });
  });
});
