import { PlayerMatch, Team } from '../api/models';
import { matchTeam, parseVsQuery, yearsActive } from './search-text';

function team(id: number, abbreviation: string, city: string, name: string): Team {
  return {
    id,
    abbreviation,
    city,
    name,
    fullName: `${city} ${name}`,
    conference: null,
    division: null,
  };
}
const TEAMS = [
  team(2, 'BOS', 'Boston', 'Celtics'),
  team(13, 'LAC', 'LA', 'Clippers'),
  team(14, 'LAL', 'Los Angeles', 'Lakers'),
  team(20, 'NYK', 'New York', 'Knicks'),
];
function match(firstSeason: number | null, lastSeason: number | null): PlayerMatch {
  return {
    id: 1,
    firstName: 'Larry',
    lastName: 'Bird',
    position: 'F',
    jerseyNumber: '33',
    teamId: null,
    team: null,
    firstSeason,
    lastSeason,
    gamesPlayed: 0,
  };
}

describe('parseVsQuery', () => {
  it('splits a name and a team on "vs", "vs.", "versus" or "against"', () => {
    expect(parseVsQuery('bird vs lakers')).toEqual({ player: 'bird', team: 'lakers' });
    expect(parseVsQuery('  Larry Bird VS. LAL ')).toEqual({
      player: 'Larry Bird',
      team: 'LAL',
    });
    expect(parseVsQuery('jokic versus knicks')?.team).toBe('knicks');
    expect(parseVsQuery('jokic against the knicks')?.team).toBe('the knicks');
  });

  it('notices "vs" before the team is typed', () => {
    expect(parseVsQuery('bird vs ')).toEqual({ player: 'bird', team: '' });
  });

  it('leaves plain names alone, even ones containing "vs"', () => {
    expect(parseVsQuery('jokic')).toBeNull();
    expect(parseVsQuery('vsevolod')).toBeNull();
    expect(parseVsQuery('vs lakers')).toBeNull();
  });
});

describe('matchTeam', () => {
  it('finds a team by abbreviation, nickname, the start of it, or its city', () => {
    expect(matchTeam(TEAMS, 'LAL')?.id).toBe(14);
    expect(matchTeam(TEAMS, 'lakers')?.id).toBe(14);
    expect(matchTeam(TEAMS, 'knic')?.id).toBe(20);
    expect(matchTeam(TEAMS, 'boston')?.id).toBe(2);
  });

  it('finds nothing for one letter or an unknown name', () => {
    expect(matchTeam(TEAMS, 'l')).toBeNull();
    expect(matchTeam(TEAMS, 'sonics')).toBeNull();
  });
});

describe('yearsActive', () => {
  it('shows a career as years, one season as its label', () => {
    expect(yearsActive(match(1979, 1991))).toBe('1979–1992');
    expect(yearsActive(match(2025, 2025))).toBe('2025-26');
    expect(yearsActive(match(null, null))).toBe('No games yet');
  });
});
