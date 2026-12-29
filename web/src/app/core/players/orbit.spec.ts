import { SeasonProfile, SimilarSeason } from '../api/models';
import {
  likenessText,
  orbitPoints,
  radarPath,
  seasonName,
  spokePoint,
  statLine,
  zShare,
} from './orbit';

const HARDEN: SeasonProfile = {
  playerId: 192,
  player: 'James Harden',
  season: 2018,
  team: 'HOU',
  gamesPlayed: 78,
  minutes: 36.77,
  points: 36.13,
  rebounds: 6.64,
  assists: 7.51,
  steals: 2.03,
  blocks: 0.74,
  threesAttempted: 13.18,
  trueShootingPct: 61.62,
};

function season(similarity: number, zScores: number[] = []): SimilarSeason {
  return { profile: HARDEN, zScores, distance: 0, similarity };
}

describe('spokePoint', () => {
  it('starts straight up and goes round clockwise', () => {
    expect(spokePoint(0, 8, 1, 100)).toEqual({ x: 0, y: -100 });
    expect(spokePoint(2, 8, 1, 100)).toEqual({ x: 100, y: 0 });
    expect(spokePoint(4, 8, 0.5, 100)).toEqual({ x: 0, y: 50 });
  });

  it('rounds to two decimals, with no negative zero', () => {
    const point = spokePoint(1, 8, 1, 100);
    expect(point).toEqual({ x: 70.71, y: -70.71 });
    expect(Object.is(spokePoint(0, 4, 1, 100).x, -0)).toBe(false);
  });
});

describe('zShare', () => {
  it('puts −3 at the center, the league average halfway and +3 at the edge', () => {
    expect(zShare(-3)).toBe(0);
    expect(zShare(0)).toBe(0.5);
    expect(zShare(1.5)).toBe(0.75);
    expect(zShare(3)).toBe(1);
  });

  it('keeps outliers on the chart', () => {
    expect(zShare(4.8)).toBe(1);
    expect(zShare(-9)).toBe(0);
  });
});

describe('radarPath', () => {
  it('joins one point per stat and closes the shape', () => {
    expect(radarPath([0, 0, 0, 0], 100)).toBe('M0 -50 L50 0 L0 50 L-50 0 Z');
    expect(radarPath([3, -3, 3, -3], 100)).toBe('M0 -100 L0 0 L0 100 L0 0 Z');
  });

  it('is empty without z-scores', () => {
    expect(radarPath([], 100)).toBe('');
  });
});

describe('orbitPoints', () => {
  it('spaces the matches evenly, the more similar the closer in', () => {
    const points = orbitPoints([season(100), season(0)], 100);
    expect(points).toEqual([
      { x: 0, y: -30 },
      { x: 0, y: 100 },
    ]);
  });
});

describe('seasonName and statLine', () => {
  it('name the season and sum it up in one decimal', () => {
    expect(seasonName(HARDEN)).toBe('James Harden · 2018-19 HOU');
    expect(statLine(HARDEN)).toBe('36.1 pts · 6.6 reb · 7.5 ast');
  });
});

describe('likenessText', () => {
  it('names the two closest stats and the furthest', () => {
    const stats = ['Minutes', 'Points', 'Steals', 'TS%'];
    const player = season(100, [2.0, 4.4, 3.3, 1.3]);
    const match = season(60, [1.0, 4.2, 0.9, 1.0]);
    expect(likenessText(player, match, stats)).toBe(
      'Closest in Points and TS%; furthest apart in Steals.',
    );
  });

  it('keeps the stats in order when the gaps are equal', () => {
    const stats = ['Minutes', 'Points', 'Rebounds'];
    const same = season(100, [1, 1, 1]);
    expect(likenessText(same, same, stats)).toBe(
      'Closest in Minutes and Points; furthest apart in Rebounds.',
    );
  });
});
