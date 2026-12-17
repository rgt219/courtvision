import { VsTeamGame, VsTeamLine } from '../api/models';
/** "8-4": his team's wins and losses against them. */
export function recordText(line: VsTeamLine): string {
  return `${line.wins}-${line.losses}`;
}
/** "12 GP · 23.4 PTS · 11.4 REB · 7.0 AST", for the "Next game" line. */
export function careerLine(line: VsTeamLine): string {
  const one = (value: number | null) => (value === null ? '–' : value.toFixed(1));
  return [
    `${line.gamesPlayed} GP`,
    `${one(line.pointsPerGame)} PTS`,
    `${one(line.reboundsPerGame)} REB`,
    `${one(line.assistsPerGame)} AST`,
  ].join(' · ');
}
/** "W 120-110", his team's score first. */
export function resultText(game: VsTeamGame): string {
  return `${game.result} ${game.teamScore ?? '–'}-${game.opponentScore ?? '–'}`;
}
/** Index of his best game against them by Game Score, or -1 for no games. */
export function bestGameIndex(games: readonly VsTeamGame[]): number {
  let best = -1;
  games.forEach((game, i) => {
    if (game.gameScore !== null && (best < 0 || game.gameScore > games[best].gameScore!)) {
      best = i;
    }
  });
  return best;
}
