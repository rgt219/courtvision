import { TrendingPlayer } from '../api/models';

export interface TrendLists {
  heatingUp: TrendingPlayer[];
  coolingOff: TrendingPlayer[];
}

export function splitTrends(players: readonly TrendingPlayer[], size: number): TrendLists {
  const byJump = (sign: number) => (a: TrendingPlayer, b: TrendingPlayer) =>
    sign * (a.jump! - b.jump!) || a.name.localeCompare(b.name);
  const heatingUp = players
    .filter((p) => p.jump !== null && p.jump > 0)
    .sort(byJump(-1))
    .slice(0, size);
  const coolingOff = players
    .filter((p) => p.jump !== null && p.jump < 0)
    .sort(byJump(1))
    .slice(0, size);
  return { heatingUp, coolingOff };
}

const MONTH = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' });

export function weekLabel(from: string | null, to: string | null): string {
  if (!from || !to) {
    return '';
  }
  const start = new Date(`${from}T00:00:00Z`);
  const end = new Date(`${to}T00:00:00Z`);
  const startText = `${MONTH.format(start)} ${start.getUTCDate()}`;
  const sameMonth = start.getUTCMonth() === end.getUTCMonth();
  const endText = sameMonth ? `${end.getUTCDate()}` : `${MONTH.format(end)} ${end.getUTCDate()}`;
  return `${startText} – ${endText}`;
}

export function signedJump(jump: number): string {
  return `${jump > 0 ? '+' : jump < 0 ? '−' : ''}${Math.abs(jump).toFixed(1)}`;
}
