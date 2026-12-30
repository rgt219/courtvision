import { Team, TeamRating } from '../api/models';
import { gamesBehindLabel, pctLabel, standings } from './standings';

function team(id: number, abbreviation: string, conference: 'East' | 'West'): Team {
  return {
    id,
    abbreviation,
    city: abbreviation,
    name: abbreviation,
    fullName: abbreviation,
    conference,
    division: null,
  };
}

function rating(teamId: number, wins: number, losses: number): TeamRating {
  return {
    standing: 0,
    teamId,
    team: '',
    gamesPlayed: wins + losses,
    wins,
    losses,
    pace: null,
    offRating: null,
    defRating: null,
    netRating: null,
  };
}

const TEAMS = [
  team(1, 'BOS', 'East'),
  team(2, 'NYK', 'East'),
  team(3, 'MIA', 'East'),
  team(4, 'OKC', 'West'),
  team(5, 'DEN', 'West'),
];

describe('standings', () => {
  it('splits by conference, East first, sorted by win percentage', () => {
    const tables = standings(TEAMS, [
      rating(1, 20, 10),
      rating(2, 24, 6),
      rating(3, 15, 15),
      rating(4, 25, 5),
      rating(5, 18, 12),
    ]);

    expect(tables.map((t) => t.conference)).toEqual(['East', 'West']);
    expect(tables[0].rows.map((r) => r.abbreviation)).toEqual(['NYK', 'BOS', 'MIA']);
    expect(tables[0].rows.map((r) => r.rank)).toEqual([1, 2, 3]);
    expect(tables[1].rows.map((r) => r.abbreviation)).toEqual(['OKC', 'DEN']);
  });

  it('counts games behind the leader, in halves', () => {
    const [east] = standings(TEAMS, [
      rating(1, 20, 10),
      rating(2, 24, 6),
      rating(3, 16, 13),
    ]);

    expect(east.rows.map((r) => r.gamesBehind)).toEqual([0, 4, 7.5]);
  });

  it('breaks a tie in percentage with more wins', () => {
    const [east] = standings(TEAMS, [
      rating(1, 10, 5),
      rating(2, 20, 10),
      rating(3, 1, 9),
    ]);

    expect(east.rows.map((r) => r.abbreviation)).toEqual(['NYK', 'BOS', 'MIA']);
  });

  it('counts a team without a rating as 0-0', () => {
    const [east] = standings(TEAMS, [rating(1, 1, 0), rating(2, 0, 1)]);

    expect(east.rows.find((r) => r.abbreviation === 'MIA')).toMatchObject({
      wins: 0,
      losses: 0,
      pct: 0,
    });
  });
});

describe('pctLabel and gamesBehindLabel', () => {
  it('writes percentages like a newspaper', () => {
    expect(pctLabel(0.6341)).toBe('.634');
    expect(pctLabel(1)).toBe('1.000');
    expect(pctLabel(0)).toBe('.000');
  });

  it('shows a dash for the leader', () => {
    expect(gamesBehindLabel(0)).toBe('—');
    expect(gamesBehindLabel(2.5)).toBe('2.5');
  });
});
