import { Conference, Team, TeamRating } from '../api/models';

/** One team's line in its conference's table. */
export interface StandingRow {
  rank: number;
  teamId: number;
  abbreviation: string;
  name: string;
  wins: number;
  losses: number;
  /** Wins divided by games, 0 to 1; 0 before a team has played. */
  pct: number;
  /** Games behind the conference leader: 0 for the leader, halves possible (2.5). */
  gamesBehind: number;
}

export interface ConferenceStandings {
  conference: Conference;
  rows: StandingRow[];
}

export function standings(
  teams: readonly Team[],
  ratings: readonly TeamRating[],
): ConferenceStandings[] {
  const byTeam = new Map(ratings.map((r) => [r.teamId, r]));
  return (['East', 'West'] as const).map((conference) => {
    const rows = teams
      .filter((team) => team.conference === conference)
      .map((team) => {
        const wins = byTeam.get(team.id)?.wins ?? 0;
        const losses = byTeam.get(team.id)?.losses ?? 0;
        const games = wins + losses;
        return {
          teamId: team.id,
          abbreviation: team.abbreviation,
          name: team.name,
          wins,
          losses,
          pct: games === 0 ? 0 : wins / games,
        };
      })
      .sort(
        (a, b) =>
          b.pct - a.pct || b.wins - a.wins || a.losses - b.losses || a.name.localeCompare(b.name),
      );
    const leader = rows[0];
    return {
      conference,
      rows: rows.map((team, i) => ({
        ...team,
        rank: i + 1,
        gamesBehind: (leader.wins - team.wins + (team.losses - leader.losses)) / 2,
      })),
    };
  });
}

/** .634, and 1.000 for an unbeaten team. */
export function pctLabel(pct: number): string {
  return pct >= 1 ? '1.000' : pct.toFixed(3).replace(/^0/, '');
}

/** "—" for the leader, "3" or "2.5" for everyone else. */
export function gamesBehindLabel(gamesBehind: number): string {
  return gamesBehind === 0 ? '—' : String(gamesBehind);
}
