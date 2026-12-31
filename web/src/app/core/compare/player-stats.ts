import { PlayerImpact, SeasonAverages } from '../api/models';
import { CompareStat } from './compare';

export interface PlayerSeason {
  averages: SeasonAverages | null;
  impact: PlayerImpact | null;
}

export const PLAYER_STATS: CompareStat<PlayerSeason>[] = [
  {
    label: 'Games',
    value: (p) => p.averages?.gamesPlayed ?? null,
    digits: 0,
    neutral: true,
  },
  { label: 'Minutes', value: (p) => p.averages?.minutesPerGame ?? null, neutral: true },
  { label: 'Points', value: (p) => p.averages?.pointsPerGame ?? null },
  { label: 'Rebounds', value: (p) => p.averages?.reboundsPerGame ?? null },
  { label: 'Assists', value: (p) => p.averages?.assistsPerGame ?? null },
  { label: 'Steals', value: (p) => p.averages?.stealsPerGame ?? null },
  { label: 'Blocks', value: (p) => p.averages?.blocksPerGame ?? null },
  {
    label: 'Turnovers',
    value: (p) => p.averages?.turnoversPerGame ?? null,
    lowerIsBetter: true,
  },
  { label: 'FG%', value: (p) => p.averages?.fieldGoalPct ?? null, suffix: '%' },
  { label: '3P%', value: (p) => p.averages?.threePointPct ?? null, suffix: '%' },
  { label: 'FT%', value: (p) => p.averages?.freeThrowPct ?? null, suffix: '%' },
  {
    label: 'True shooting',
    value: (p) => p.averages?.trueShootingPct ?? null,
    suffix: '%',
  },
  { label: 'PER', value: (p) => p.impact?.per ?? null },
  { label: 'BPM', value: (p) => p.impact?.bpm ?? null, signed: true },
  { label: 'VORP', value: (p) => p.impact?.vorp ?? null },
];

export function compareQuery(
  p1: number | null,
  s1: number | null,
  p2: number | null = null,
  s2: number | null = null,
): Record<string, number> {
  const entries = Object.entries({ p1, s1, p2, s2 }).filter(([, value]) => value !== null);
  return Object.fromEntries(entries) as Record<string, number>;
}

export function parseId(value: string | number | null | undefined): number | null {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}
