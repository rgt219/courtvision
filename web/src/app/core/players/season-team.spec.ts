import { SeasonTeam, TeamSummary } from '../api/models';
import { bannerTeams, teamsIn } from './season-team';
const BOS: TeamSummary = { id: 2, abbreviation: 'BOS', fullName: 'Boston Celtics' };
function played(season: number, team: TeamSummary, games: number): SeasonTeam {
  return { season, ...team, gamesPlayed: games };
}
const PHX: TeamSummary = { id: 24, abbreviation: 'PHX', fullName: 'Phoenix Suns' };
const HOU: TeamSummary = { id: 11, abbreviation: 'HOU', fullName: 'Houston Rockets' };
const BKN: TeamSummary = { id: 3, abbreviation: 'BKN', fullName: 'Brooklyn Nets' };
/** Newest season first; 2020-21 was a traded season: more games for Brooklyn. */
const TEAMS: SeasonTeam[] = [
  played(2022, PHX, 74),
  played(2021, BKN, 55),
  played(2020, BKN, 36),
  played(2020, HOU, 8),
  played(2019, HOU, 68),
];
describe('teamsIn', () => {
  it('keeps one season, in the order given (most games first)', () => {
    expect(teamsIn(TEAMS, 2020).map((t) => t.abbreviation)).toEqual(['BKN', 'HOU']);
  });
  it('is empty for a season he did not play', () => {
    expect(teamsIn(TEAMS, 1999)).toEqual([]);
  });
});
describe('bannerTeams', () => {
  it('shows where he plays now for the current season', () => {
    expect(bannerTeams(TEAMS, 2026, BOS, 2026)).toEqual([BOS]);
  });
  it('shows nothing for the current season when he has no team', () => {
    expect(bannerTeams(TEAMS, 2026, null, 2026)).toEqual([]);
  });
  it('shows the team he played for in a past season, as a summary', () => {
    expect(bannerTeams(TEAMS, 2019, BOS, 2026)).toEqual([HOU]);
  });
  it('shows both teams for a traded season, the one with more games first', () => {
    expect(bannerTeams(TEAMS, 2020, BOS, 2026)).toEqual([BKN, HOU]);
  });
  it('shows nothing for a past season he did not play', () => {
    expect(bannerTeams(TEAMS, 2010, BOS, 2026)).toEqual([]);
  });
});
