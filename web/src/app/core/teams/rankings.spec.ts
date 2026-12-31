import { TeamRanking } from '../api/models';
import {
  RANKING_CATEGORIES,
  RankingKey,
  rankTeams,
  spread,
  versusAverage,
} from './rankings';

function team(
  id: number,
  abbreviation: string,
  values: Partial<TeamRanking>,
): TeamRanking {
  return {
    teamId: id,
    team: abbreviation,
    name: abbreviation,
    conference: null,
    gamesPlayed: 30,
    wins: 15,
    losses: 15,
    netRating: null,
    offRating: null,
    defRating: null,
    pace: null,
    pointsPerGame: null,
    oppPointsPerGame: null,
    fg3Pct: null,
    assistsPerGame: null,
    reboundsPerGame: null,
    turnoversPerGame: null,
    ...values,
  };
}

const category = (key: RankingKey) => RANKING_CATEGORIES.find((c) => c.key === key)!;

describe('rankTeams', () => {
  it('puts the biggest number first', () => {
    const teams = [
      team(1, 'BOS', { offRating: 115.2 }),
      team(2, 'OKC', { offRating: 120.4 }),
      team(3, 'DEN', { offRating: 118.0 }),
    ];

    const ranking = rankTeams(teams, category('offRating'));

    expect(ranking.rows.map((r) => r.team)).toEqual(['OKC', 'DEN', 'BOS']);
    expect(ranking.rows.map((r) => r.rank)).toEqual([1, 2, 3]);
    expect(ranking.rows[0]).toEqual({
      rank: 1,
      teamId: 2,
      team: 'OKC',
      name: 'OKC',
      value: 120.4,
    });
  });

  it('puts the smallest number first when lower is better', () => {
    const teams = [
      team(1, 'BOS', { defRating: 110.0 }),
      team(2, 'OKC', { defRating: 104.5 }),
      team(3, 'DEN', { defRating: 112.3 }),
    ];

    const ranking = rankTeams(teams, category('defRating'));

    expect(ranking.rows.map((r) => r.team)).toEqual(['OKC', 'BOS', 'DEN']);
  });

  it('shares ranks on ties, skips the next and lists ties by name', () => {
    const teams = [
      team(1, 'NYK', { assistsPerGame: 27.0 }),
      team(2, 'BOS', { assistsPerGame: 27.0 }),
      team(3, 'OKC', { assistsPerGame: 29.5 }),
      team(4, 'DEN', { assistsPerGame: 25.1 }),
    ];

    const ranking = rankTeams(teams, category('assistsPerGame'));

    expect(ranking.rows.map((r) => `${r.rank} ${r.team}`)).toEqual([
      '1 OKC',
      '2 BOS',
      '2 NYK',
      '4 DEN',
    ]);
  });

  it('leaves out teams without a value, and averages the rest to one decimal', () => {
    const teams = [
      team(1, 'BOS', { fg3Pct: 38.0 }),
      team(2, 'OKC', { fg3Pct: null }),
      team(3, 'DEN', { fg3Pct: 36.5 }),
      team(4, 'NYK', { fg3Pct: 35.0 }),
    ];

    const ranking = rankTeams(teams, category('fg3Pct'));

    expect(ranking.rows.map((r) => r.team)).toEqual(['BOS', 'DEN', 'NYK']);
    expect(ranking.average).toBe(36.5);
  });

  it('has no rows and no average without teams', () => {
    expect(rankTeams([], category('netRating'))).toEqual({ rows: [], average: null });
  });
});

describe('spread', () => {
  it('places the best at 1, the worst at 0 and the average between', () => {
    const ranking = rankTeams(
      [
        team(1, 'BOS', { turnoversPerGame: 12 }),
        team(2, 'OKC', { turnoversPerGame: 11 }),
        team(3, 'DEN', { turnoversPerGame: 15 }),
      ],
      category('turnoversPerGame'),
    );

    const result = spread(ranking);

    expect(result.positions).toEqual([1, 0.75, 0]);
    expect(result.average).toBeCloseTo(0.575, 5); // 12.7 is 2.3 from the worst
  });

  it('puts everyone in the middle when every value is the same', () => {
    const ranking = rankTeams(
      [team(1, 'BOS', { pace: 99 }), team(2, 'OKC', { pace: 99 })],
      { key: 'pace', label: 'Pace', unit: 'PACE', blurb: '' },
    );

    expect(spread(ranking)).toEqual({ positions: [0.5, 0.5], average: 0.5 });
  });
});

describe('versusAverage', () => {
  it('shows the gap with a sign', () => {
    expect(versusAverage(118.4, 114.3)).toBe('+4.1 vs avg');
    expect(versusAverage(106.0, 108.0)).toBe('−2.0 vs avg');
  });

  it('says league average when there is no gap, and nothing without an average', () => {
    expect(versusAverage(110.0, 110.0)).toBe('league average');
    expect(versusAverage(110.0, null)).toBe('');
  });
});
