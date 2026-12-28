import { SeasonTeam, TeamSummary } from '../api/models';

export function teamsIn(teams: readonly SeasonTeam[], season: number) {
  return teams.filter((team) => team.season === season);
}

export function bannerTeams(
  teams: readonly SeasonTeam[],
  season: number,
  current: TeamSummary | null,
  currentSeason: number,
): TeamSummary[] {
  if (season === currentSeason) {
    return current ? [current] : [];
  }

  return teamsIn(teams, season).map(({ id, abbreviation, fullName }) => ({
    id,
    abbreviation,
    fullName,
  }));
}
