import { Game } from '../api/models';
import { isFinal } from './team-games';
/* ── Given: dates ── */
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "2025-12-25" → true. Anything else (a typo in the URL) → false. */
export function isIsoDate(text: string | null | undefined): text is string {
  return !!text && /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text));
}
/** addDays('2025-12-30', 3) → '2026-01-02'. Works in UTC so clock changes can't skip a
day. */
export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}
export interface DayChip {
  date: string;
  weekday: string;
  day: number;
  month: string;
}
/** Seven chips with `date` in the middle: three days before, three after. */
export function weekAround(date: string): DayChip[] {
  return [-3, -2, -1, 0, 1, 2, 3].map((offset) => {
    const iso = addDays(date, offset);
    const d = new Date(`${iso}T00:00:00Z`);
    return {
      date: iso,
      weekday: WEEKDAYS[d.getUTCDay()],
      day: d.getUTCDate(),
      month: MONTHS[d.getUTCMonth()],
    };
  });
}
/** "2025-12-25" → "Thursday, December 25, 2025". */
export function longDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
}
/** A scheduled game's status is its tip-off time, e.g. "2025-12-25T17:00:00Z" → "12:00 PM
ET". */
export function tipLabel(status: string | null): string {
  if (!status) {
    return 'Time TBD';
  }
  if (!/^\d{4}-\d{2}-\d{2}T/.test(status)) {
    return status; // already readable, e.g. "7:00 PM ET"
  }
  const time = new Date(status).toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: 'America/New_York',
  });
  return `${time} ET`;
}
/* ── You write: one game ── */
export type GameState = 'final' | 'live' | 'scheduled';
/** Final if the status starts with "Final"; live if it mentions a quarter, halftime or OT;
otherwise scheduled. */
export function gameState(game: Game): GameState {
  if (isFinal(game)) {
    return 'final';
  }
  return /qtr|half|ot\b/i.test(game.status ?? '') ? 'live' : 'scheduled';
}
/** Which side won a finished game, or null if it isn't finished. */
export function winnerSide(game: Game): 'home' | 'visitor' | null {
  if (
    gameState(game) !== 'final' ||
    game.homeTeamScore === null ||
    game.visitorTeamScore === null
  ) {
    return null;
  }
  return game.homeTeamScore > game.visitorTeamScore ? 'home' : 'visitor';
}
/** The home team's share of the points so far, 0 to 1. Null before anyone scores. */
export function homeShare(game: Game): number | null {
  const home = game.homeTeamScore ?? 0;
  const total = home + (game.visitorTeamScore ?? 0);
  return total > 0 ? home / total : null;
}
export type Closeness = 'Nail-biter' | 'Blowout';
/** Finished games only: won by 3 or fewer is a nail-biter, by 20 or more a blowout. */
export function closeness(game: Game): Closeness | null {
  if (!winnerSide(game)) {
    return null;
  }
  const margin = Math.abs(game.homeTeamScore! - game.visitorTeamScore!);
  if (margin <= 3) {
    return 'Nail-biter';
  }
  return margin >= 20 ? 'Blowout' : null;
}
/* ── You write: the whole night ── */
export type GameOrder = 'Tip-off' | 'Closest' | 'Most points';
function margin(game: Game): number {
  return winnerSide(game) ? Math.abs(game.homeTeamScore! - game.visitorTeamScore!) : Infinity;
}
function points(game: Game): number {
  return (game.homeTeamScore ?? 0) + (game.visitorTeamScore ?? 0);
}
/** A sorted copy. Tip-off keeps the API's order; unfinished games go last when sorting by
closeness. */
export function orderGames(games: readonly Game[], order: GameOrder): Game[] {
  const copy = [...games];
  if (order === 'Closest') {
    copy.sort((a, b) => margin(a) - margin(b));
  } else if (order === 'Most points') {
    copy.sort((a, b) => points(b) - points(a));
  }
  return copy;
}
/* ── Given: the summary line and labels ── */
export interface NightSummary {
  games: number;
  finals: number;
  nailBiters: number;
  points: number;
  closest: Game | null;
}
export function nightSummary(games: readonly Game[]): NightSummary {
  const finals = games.filter((game) => winnerSide(game));
  return {
    games: games.length,
    finals: finals.length,
    nailBiters: finals.filter((game) => closeness(game) === 'Nail-biter').length,
    points: finals.reduce((sum, game) => sum + points(game), 0),
    closest: orderGames(finals, 'Closest')[0] ?? null,
  };
}
/** What a screen reader hears for a score bug: "Final: Cleveland Cavaliers 124, at New
York Knicks 126". */
export function gameLabel(game: Game): string {
  const state = gameState(game);
  const when =
    state === 'final' ? 'Final' : state === 'live' ? `Live, ${game.status}` : tipLabel(game.status);
  const away = `${game.visitorTeam.fullName}${state === 'scheduled' ? '' : ` ${game.visitorTeamScore ?? 0}`}`;
  const home = `${game.homeTeam.fullName}${state === 'scheduled' ? '' : ` ${game.homeTeamScore ?? 0}`}`;
  return `${when}: ${away}, at ${home}`;
}
