import { TeamRanking } from '../api/models';
import { CompareStat } from './compare';

/** Wins as a share of games, 0 to 100; null without games. */
export function winPct(team: TeamRanking | null): number | null {
  if (!team || team.wins + team.losses === 0) {
    return null;
  }
  return (100 * team.wins) / (team.wins + team.losses);
}

export const TEAM_STATS: CompareStat<TeamRanking | null>[] = [
  { label: 'Games', value: (t) => t?.gamesPlayed ?? null, digits: 0, neutral: true },
  { label: 'Win %', value: winPct, suffix: '%' },
  { label: 'Net rating', value: (t) => t?.netRating ?? null, signed: true },
  { label: 'Offense', value: (t) => t?.offRating ?? null },
  { label: 'Defense', value: (t) => t?.defRating ?? null, lowerIsBetter: true },
  { label: 'Pace', value: (t) => t?.pace ?? null, neutral: true },
  { label: 'Points', value: (t) => t?.pointsPerGame ?? null },
  {
    label: 'Points allowed',
    value: (t) => t?.oppPointsPerGame ?? null,
    lowerIsBetter: true,
  },
  { label: '3P%', value: (t) => t?.fg3Pct ?? null, suffix: '%' },
  { label: 'Assists', value: (t) => t?.assistsPerGame ?? null },
  { label: 'Rebounds', value: (t) => t?.reboundsPerGame ?? null },
  { label: 'Turnovers', value: (t) => t?.turnoversPerGame ?? null, lowerIsBetter: true },
];

export function teamCompareQuery(
  teamId: number,
  season: number | null,
): Record<string, string | number> {
  return season === null
    ? { view: 'teams', t1: teamId }
    : { view: 'teams', t1: teamId, s1: season };
}
