import { CareerLine, SeasonAverages } from '../api/models';

export interface Comparison {
  label: string;
  season: number | null;
  career: number | null;
  change: number | null;
}

const STATS = [
  ['Points', 'pointsPerGame'],
  ['Rebounds', 'reboundsPerGame'],
  ['Assists', 'assistsPerGame'],
  ['Steals', 'stealsPerGame'],
  ['Blocks', 'blocksPerGame'],
  ['TS%', 'trueShootingPct'],
] as const;

export function compareToCareer(season: SeasonAverages, career: CareerLine) {
  return STATS.map(([label, key]) => {
    const now = season[key];
    const usual = career[key];

    const change = now === null || usual === null ? null : Math.round((now - usual) * 10) / 10 || 0;
    return { label, season: now, career: usual, change };
  });
}

export function changeText(change: number | null): string {
  if (change === null) {
    return '–';
  }
  return change > 0 ? `+${change.toFixed(1)}` : change.toFixed(1);
}
