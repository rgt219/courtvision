import { SeasonProfile, SimilarSeason } from '../api/models';
import { seasonLabel } from '../season';

export const RADAR_LIMIT = 3;
export const ORBIT_INNER = 0.3;
export interface Point {
  x: number;
  y: number;
}

function round(value: number): number {
  return Math.round(value * 100) / 100 || 0;
}

export function spokePoint(index: number, count: number, share: number, radius: number): Point {
  const angle = (2 * Math.PI * index) / count - Math.PI / 2;
  return {
    x: round(Math.cos(angle) * share * radius),
    y: round(Math.sin(angle) * share * radius),
  };
}

export function zShare(z: number): number {
  const clamped = Math.max(-RADAR_LIMIT, Math.min(RADAR_LIMIT, z));
  return (clamped + RADAR_LIMIT) / (2 * RADAR_LIMIT);
}

export function radarPath(zScores: readonly number[], radius: number): string {
  if (zScores.length === 0) {
    return '';
  }
  const points = zScores.map((z, i) => spokePoint(i, zScores.length, zShare(z), radius));
  return points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.y}`).join(' ') + ' Z';
}

export function orbitPoints(matches: readonly SimilarSeason[], radius: number): Point[] {
  return matches.map((match, i) => {
    const share = ORBIT_INNER + (1 - ORBIT_INNER) * (1 - match.similarity / 100);
    return spokePoint(i, matches.length, share, radius);
  });
}

export function seasonName(profile: SeasonProfile): string {
  return `${profile.player} · ${seasonLabel(profile.season)} ${profile.team}`;
}

export function statLine(profile: SeasonProfile): string {
  const one = (value: number) => value.toFixed(1);
  const { points, rebounds, assists } = profile;
  return `${one(points)} pts · ${one(rebounds)} reb · ${one(assists)} ast`;
}

export function likenessText(
  player: SimilarSeason,
  match: SimilarSeason,
  stats: readonly string[],
): string {
  const gaps = stats.map((label, i) => ({
    label,
    gap: Math.abs(player.zScores[i] - match.zScores[i]),
  }));

  const sorted = [...gaps].sort((a, b) => a.gap - b.gap);
  const closest = sorted.slice(0, 2).map((g) => g.label);
  const furthest = sorted[sorted.length - 1].label;
  return `Closest in ${closest.join(' and ')}; furthest apart in ${furthest}.`;
}
