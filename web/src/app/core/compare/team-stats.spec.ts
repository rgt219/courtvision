import { TeamRanking } from '../api/models';
import { compareRows } from './compare';
import { TEAM_STATS, teamCompareQuery, winPct } from './team-stats';

function team(values: Partial<TeamRanking>): TeamRanking {
  return {
    teamId: 1,
    team: 'CHI',
    name: 'Bulls',
    conference: 'East',
    gamesPlayed: 82,
    wins: 41,
    losses: 41,
    netRating: 0,
    offRating: 110,
    defRating: 110,
    pace: 98,
    pointsPerGame: 105,
    oppPointsPerGame: 105,
    fg3Pct: 35,
    assistsPerGame: 24,
    reboundsPerGame: 43,
    turnoversPerGame: 14,
    ...values,
  };
}

const bulls96 = team({
  wins: 72,
  losses: 10,
  netRating: 13.4,
  offRating: 115.2,
  defRating: 101.8,
  pace: 91.1,
  pointsPerGame: 105.2,
  oppPointsPerGame: 92.9,
  fg3Pct: 40.3,
  assistsPerGame: 24.8,
  reboundsPerGame: 44.6,
  turnoversPerGame: 13.4,
});
const warriors17 = team({
  teamId: 10,
  team: 'GSW',
  name: 'Warriors',
  conference: 'West',
  wins: 67,
  losses: 15,
  netRating: 11.6,
  offRating: 115.6,
  defRating: 104.0,
  pace: 99.8,
  pointsPerGame: 115.9,
  oppPointsPerGame: 104.3,
  fg3Pct: 38.3,
  assistsPerGame: 30.4,
  reboundsPerGame: 44.4,
  turnoversPerGame: 14.8,
});

describe('TEAM_STATS', () => {
  const rows = compareRows(TEAM_STATS, bulls96, warriors17);
  const row = (label: string) => rows.find((r) => r.label === label)!;

  it('has the twelve rows in page order', () => {
    expect(rows.map((r) => r.label)).toEqual([
      'Games',
      'Win %',
      'Net rating',
      'Offense',
      'Defense',
      'Pace',
      'Points',
      'Points allowed',
      '3P%',
      'Assists',
      'Rebounds',
      'Turnovers',
    ]);
  });

  it('shows win % and 3P% with a percent sign, and net rating with its sign', () => {
    expect(row('Win %').aText).toBe('87.8%');
    expect(row('3P%').bText).toBe('38.3%');
    expect(row('Net rating').aText).toBe('+13.4');
  });

  it('lights the lower number for defense, points allowed and turnovers', () => {
    expect(row('Defense').better).toBe('a');
    expect(row('Points allowed').better).toBe('a');
    expect(row('Turnovers').better).toBe('a');
    expect(row('Points').better).toBe('b');
  });

  it('never lights games or pace', () => {
    expect(row('Games').better).toBeNull();
    expect(row('Pace').better).toBeNull();
  });

  it('shows dashes for a side with no season', () => {
    const empty = compareRows(TEAM_STATS, bulls96, null);

    expect(empty.every((r) => r.bText === '—' && r.better === null)).toBe(true);
  });
});

describe('winPct', () => {
  it('is wins over games, or null without games', () => {
    expect(winPct(bulls96)).toBeCloseTo(87.8, 1);
    expect(winPct(team({ wins: 0, losses: 0 }))).toBeNull();
    expect(winPct(null)).toBeNull();
  });
});

describe('teamCompareQuery', () => {
  it('opens team view with the team on the left', () => {
    expect(teamCompareQuery(1, 1995)).toEqual({ view: 'teams', t1: 1, s1: 1995 });
    expect(teamCompareQuery(1, null)).toEqual({ view: 'teams', t1: 1 });
  });
});
