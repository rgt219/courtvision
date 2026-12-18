import { DEFAULT_SEASON, seasonLabel, setDefaultSeason } from './season';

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
