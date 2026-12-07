import { Game, TeamSummary } from '../api/models';
/** One game seen from one team's side: "us" vs "them". */
export interface TeamGame {
  id: number;
  date: string;
  home: boolean;
  opponent: TeamSummary;
  teamScore: number | null;
  opponentScore: number | null;
  result: 'W' | 'L' | null; // null = not played yet
  margin: number | null; // positive = won by that many
  postseason: boolean;
}
export interface WinLoss {
  wins: number;
  losses: number;
}

export function toTeamGames(games: readonly Game[], teamId: number): TeamGame[] {
  return games.map((game) => {
    const home = game.homeTeam.id === teamId;
    const teamScore = home ? game.homeTeamScore : game.visitorTeamScore;
    const opponentScore = home ? game.visitorTeamScore : game.homeTeamScore;
    const played = isFinal(game) && teamScore !== null && opponentScore !== null;
    return {
      id: game.id,
      date: game.date,
      home,
      opponent: home ? game.visitorTeam : game.homeTeam,
      teamScore,
      opponentScore,
      result: played ? (teamScore! > opponentScore! ? 'W' : 'L') : null,
      margin: played ? teamScore! - opponentScore! : null,
      postseason: game.postseason,
    };
  });
}
export function isFinal(game: Game): boolean {
  return (game.status ?? '').toLowerCase().startsWith('final');
}
/** Wins and losses among played games. */
export function recordOf(games: readonly TeamGame[]): WinLoss {
  return {
    wins: games.filter((g) => g.result === 'W').length,
    losses: games.filter((g) => g.result === 'L').length,
  };
}

export function streakOf(games: readonly TeamGame[]): string {
  const played = games.filter((g) => g.result !== null);
  const last = played.at(-1);
  if (!last) {
    return '';
  }
  let count = 0;
  for (let i = played.length - 1; i >= 0 && played[i].result === last.result; i--) {
    count++;
  }
  return `${last.result}${count}`;
}
/** The most recent n played games, oldest first. */
export function lastPlayed(games: readonly TeamGame[], n: number): TeamGame[] {
  return games.filter((g) => g.result !== null).slice(-n);
}
export function formatRecord(record: WinLoss): string {
  return `${record.wins}-${record.losses}`;
}
