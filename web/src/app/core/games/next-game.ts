import { TeamGame } from './team-games';
/** Today's date on the visitor's clock, e.g. "2026-12-17". */
export function localIsoDate(now: Date = new Date()): string {
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}
/**
 * The team's next game: the first one not played yet, today or later. A postponed game
 * from last week isn't "next". Null between seasons. `games` is oldest first.
 */
export function nextGame(games: readonly TeamGame[], today: string): TeamGame | null {
  return games.find((game) => game.result === null && game.date >= today) ?? null;
}
