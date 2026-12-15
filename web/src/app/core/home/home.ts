import { GameNight, Home, HomeGame, Spotlight, TeamRecord } from '../../core/api/models';
import { addDays, gameState, tipLabel } from '../../core/games/scoreboard';

export type NightKey = 'previous' | 'current' | 'next';
export interface NightTab {
  key: NightKey;
  label: string;
  night: GameNight;
}

export function shortDate(date: string): string {
  return new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}
export function nightTabs(home: Home): NightTab[] {
  const tabs: NightTab[] = [];
  if (home.previous) {
    const yesterday = addDays(home.today, -1);
    const label = home.previous.date === yesterday ? 'Last night' : shortDate(home.previous.date);
    tabs.push({ key: 'previous', label, night: home.previous });
  }
  tabs.push({ key: 'current', label: 'Tonight', night: home.current });
  if (home.next) {
    const tomorrow = addDays(home.today, 1);
    const label = home.next.date === tomorrow ? 'Tomorrow' : shortDate(home.next.date);
    tabs.push({ key: 'next', label, night: home.next });
  }
  return tabs;
}
export function firstTab(home: Home): NightKey {
  if (home.current.games.length > 0 || !home.previous) {
    return 'current';
  }
  return 'previous';
}

export function recordLabel(record: TeamRecord): string {
  return `${record.wins}-${record.losses}`;
}

export function cardStatus(game: HomeGame['game']): string {
  switch (gameState(game)) {
    case 'final':
      return (game.status ?? 'Final').toUpperCase();
    case 'live':
      return game.status ?? 'Live';
    default:
      return tipLabel(game.status);
  }
}

export function nameLines(name: string): [string, string] {
  const space = name.indexOf(' ');
  return space < 0 ? ['', name] : [name.slice(0, space), name.slice(space + 1)];
}
const POSITIONS: Record<string, string> = { G: 'Guard', F: 'Forward', C: 'Center' };
export function positionLabel(position: string | null): string {
  if (!position) {
    return '';
  }
  return position
    .split('-')
    .map((part) => POSITIONS[part] ?? part)
    .join('-');
}

export function tonightLine(spot: Spotlight, tonight: GameNight): string {
  const match = tonight.games.find(
    ({ game }) =>
      game.homeTeam.abbreviation === spot.team || game.visitorTeam.abbreviation === spot.team,
  );
  if (!match) {
    return 'Season spotlight';
  }
  const atHome = match.game.homeTeam.abbreviation === spot.team;
  const opponent = atHome ? match.game.visitorTeam : match.game.homeTeam;
  const where = `${atHome ? 'vs' : '@'} ${opponent.abbreviation}`;
  switch (gameState(match.game)) {
    case 'scheduled':
      return `Plays tonight · ${where} ${tipLabel(match.game.status)}`;
    case 'live':
      return `Playing now · ${where}`;
    default:
      return `Played tonight · ${where}`;
  }
}

export function nextIndex(i: number, count: number): number {
  return count === 0 ? 0 : (i + 1) % count;
}
