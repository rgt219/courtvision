import { TeamGame, WinLoss, recordOf } from './team-games';
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export function scoreLine(game: TeamGame): string {
  return game.result ? `${game.result} ${game.teamScore}–${game.opponentScore}` : '';
}

export interface MonthGroup {
  key: string;
  label: string;
  games: TeamGame[];
  record: WinLoss;
}

export function groupByMonth(games: readonly TeamGame[]): MonthGroup[] {
  const groups: MonthGroup[] = [];
  for (const game of games) {
    const key = game.date.slice(0, 7);
    let group = groups.at(-1);
    if (group?.key !== key) {
      const [year, month] = key.split('-').map(Number);
      group = {
        key,
        label: `${MONTHS[month - 1]} ${year}`,
        games: [],
        record: { wins: 0, losses: 0 },
      };
      groups.push(group);
    }
    group.games.push(game);
  }
  return groups.map((group) => ({ ...group, record: recordOf(group.games) }));
}

export interface RecordPoint {
  wins: number;
  losses: number;
  diff: number;
}
export function runningRecord(games: readonly TeamGame[]): RecordPoint[] {
  let wins = 0;
  let losses = 0;
  return games
    .filter((game) => game.result !== null)
    .map((game) => {
      if (game.result === 'W') {
        wins++;
      } else {
        losses++;
      }
      return { wins, losses, diff: wins - losses };
    });
}

export function monthStarts(games: readonly TeamGame[]): { index: number; label: string }[] {
  const starts: { index: number; label: string }[] = [];
  games
    .filter((game) => game.result !== null)
    .forEach((game, index) => {
      const label = MONTHS[Number(game.date.slice(5, 7)) - 1].slice(0, 3);
      if (starts.at(-1)?.label !== label) {
        starts.push({ index, label });
      }
    });
  return starts;
}

export function shortDate(date: string): string {
  return `${MONTHS[Number(date.slice(5, 7)) - 1].slice(0, 3)} ${Number(date.slice(8, 10))}`;
}
/** Lowercase with accents removed, so "Dončić" matches "doncic". */
function fold(text: string): string {
  return text.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
}
/**
* Does this game match what was typed? Checks the opponent's full name, abbreviation and
the
* short date, so "bos", "celtics" and "dec 25" all work. An empty query matches every
game.
*/
export function matchesQuery(game: TeamGame, query: string): boolean {
  const typed = fold(query.trim());
  if (!typed) {
    return true;
  }
  return fold(`${game.opponent.fullName} ${game.opponent.abbreviation}
${shortDate(game.date)}`).includes(typed);
}
/** The month to open on: the last one with a played game, or the first month if none are
played yet. */
export function latestMonthKey(months: readonly MonthGroup[]): string {
  for (let i = months.length - 1; i >= 0; i--) {
    if (months[i].games.some((game) => game.result !== null)) {
      return months[i].key;
    }
  }
  return months[0]?.key ?? '';
}
/** How full a margin bar is, from 0 to 1. A 20-point game (or more) is a full bar. */
export function marginShare(margin: number | null, full = 20): number {
  return margin === null ? 0 : Math.min(Math.abs(margin) / full, 1);
}
