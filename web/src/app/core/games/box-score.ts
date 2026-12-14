import { BoxScoreLine } from '../api/models';
export type StatKey =
  | 'pts'
  | 'reb'
  | 'oreb'
  | 'dreb'
  | 'ast'
  | 'stl'
  | 'blk'
  | 'turnover'
  | 'pf'
  | 'fgm'
  | 'fga'
  | 'fg3m'
  | 'fg3a'
  | 'ftm'
  | 'fta';

export type Totals = Record<StatKey, number>;

const STAT_KEYS: StatKey[] = [
  'pts',
  'reb',
  'oreb',
  'dreb',
  'ast',
  'stl',
  'blk',
  'turnover',
  'pf',
  'fgm',
  'fga',
  'fg3m',
  'fg3a',
  'ftm',
  'fta',
];
const round1 = (x: number) => Math.round(x * 10) / 10;

export function secondsOf(minutes: string | null): number {
  if (!minutes) {
    return 0;
  }
  const [min, sec] = minutes.split(':').map(Number);
  return min * 60 + (sec || 0);
}

/** "26:00" → "26" (the feed only has whole minutes); "26:30" → "26:30"; missing or "0:00" → "–". */
export function minutesLabel(minutes: string | null): string {
  const seconds = secondsOf(minutes);
  if (seconds <= 0) {
    return '–';
  }
  const min = Math.floor(seconds / 60);
  const sec = seconds % 60;
  return sec === 0 ? `${min}` : `${min}:${String(sec).padStart(2, '0')}`;
}

export function totalsOf(lines: readonly BoxScoreLine[]): Totals {
  const totals = Object.fromEntries(STAT_KEYS.map((key) => [key, 0])) as Totals;
  return lines.reduce((sum, line) => {
    for (const key of STAT_KEYS) {
      sum[key] += line[key] ?? 0;
    }
    return sum;
  }, totals);
}

export interface PointsMix {
  twos: number;
  threes: number;
  freeThrows: number;
}

export function pointsMix(totals: Totals): PointsMix {
  return {
    twos: (totals.fgm - totals.fg3m) * 2,
    threes: totals.fg3m * 3,
    freeThrows: totals.ftm,
  };
}

export interface FourFactors {
  efg: number;
  tov: number;
  orb: number;
  ftr: number;
}

export function fourFactors(us: Totals, them: Totals): FourFactors {
  const pct = (part: number, whole: number) => (whole > 0 ? round1((part / whole) * 100) : 0);
  return {
    efg: pct(us.fgm + 0.5 * us.fg3m, us.fga),
    tov: pct(us.turnover, us.fga + 0.44 * us.fta + us.turnover),
    orb: pct(us.oreb, us.oreb + them.dreb),
    ftr: pct(us.ftm, us.fga),
  };
}

export function didPlay(line: BoxScoreLine): boolean {
  return secondsOf(line.minutes) > 0;
}
export interface TeamBox {
  abbreviation: string;
  players: BoxScoreLine[];
  dnp: BoxScoreLine[];
  totals: Totals;
}
export function teamBox(lines: readonly BoxScoreLine[], abbreviation: string): TeamBox {
  const ours = lines.filter((line) => line.team === abbreviation);
  const players = ours.filter(didPlay);
  return {
    abbreviation,
    players,
    dnp: ours.filter((line) => !didPlay(line)),
    totals: totalsOf(players),
  };
}

export function gameScore(line: BoxScoreLine): number {
  const n = (key: StatKey) => line[key] ?? 0;
  return round1(
    n('pts') +
      0.4 * n('fgm') -
      0.7 * n('fga') -
      0.4 * (n('fta') - n('ftm')) +
      0.7 * n('oreb') +
      0.3 * n('dreb') +
      n('stl') +
      0.7 * n('ast') +
      0.7 * n('blk') -
      0.4 * n('pf') -
      n('turnover'),
  );
}

export function standout(lines: readonly BoxScoreLine[]): BoxScoreLine | null {
  return lines
    .filter(didPlay)
    .reduce<BoxScoreLine | null>(
      (best, line) => (!best || gameScore(line) > gameScore(best) ? line : best),
      null,
    );
}

export function columnBest(
  lines: readonly BoxScoreLine[],
  keys: readonly StatKey[],
): Partial<Record<StatKey, number>> {
  const best: Partial<Record<StatKey, number>> = {};
  for (const key of keys) {
    const top = Math.max(0, ...lines.map((line) => line[key] ?? 0));
    if (top > 0) {
      best[key] = top;
    }
  }
  return best;
}

export function madeOf(made: number | null, attempted: number | null): string {
  return `${made ?? 0}-${attempted ?? 0}`;
}

export function pctOf(made: number, attempted: number): number | null {
  return attempted > 0 ? round1((made / attempted) * 100) : null;
}
