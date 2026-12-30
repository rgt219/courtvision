import { Play, Shot, WinPoint } from '../api/models';
import { teamColors } from '../teams/team-colors';

export interface TeamSide {
  abbreviation: string;
  color: string;
}

export const QUARTER = 12 * 60;
export const OVERTIME = 5 * 60;

export function periodLabel(period: number): string {
  if (period <= 4) {
    return `Q${period}`;
  }
  return period === 5 ? 'OT' : `${period - 4}OT`;
}

interface InPeriod {
  period: number;
}

export function periodOptions(items: readonly InPeriod[]): string[] {
  const periods = [...new Set(items.map((p) => p.period))].sort((a, b) => a - b);
  return ['All', ...periods.map(periodLabel)];
}

export function visiblePlays(
  plays: readonly Play[],
  period: number | null,
  scoringOnly: boolean,
): Play[] {
  return plays.filter(
    (play) => (period === null || play.period === period) && (!scoringOnly || play.scoringPlay),
  );
  return [];
}

export function labelPeriod(label: string, items: readonly InPeriod[]): number | null {
  return items.find((p) => periodLabel(p.period) === label)?.period ?? null;
}

export function gameSeconds(lastPeriod: number): number {
  return 4 * QUARTER + Math.max(0, lastPeriod - 4) * OVERTIME;
}

export function periodMarks(lastPeriod: number, width: number) {
  const total = gameSeconds(Math.max(4, lastPeriod));
  const marks: { start: number; middle: number; label: string }[] = [];
  let at = 0;
  for (let period = 1; period <= Math.max(4, lastPeriod); period++) {
    const length = period <= 4 ? QUARTER : OVERTIME;
    marks.push({
      start: round((at / total) * width),
      middle: round(((at + length / 2) / total) * width),
      label: periodLabel(period),
    });
    at += length;
  }
  return marks;
}

export function probabilityLine(
  points: readonly WinPoint[],
  totalSeconds: number,
  width: number,
  height: number,
): string {
  return points
    .map((point, i) => {
      const x = round((point.elapsedSeconds / totalSeconds) * width);
      const y = round((1 - point.homeWinProbability) * height);
      return `${i === 0 ? 'M' : 'L'}${x} ${y}`;
    })
    .join(' ');
}

/** The same line closed along the 50% line, so it can be filled above and below. */
export function probabilityArea(
  points: readonly WinPoint[],
  totalSeconds: number,
  width: number,
  height: number,
): string {
  if (points.length === 0) {
    return '';
  }
  const line = probabilityLine(points, totalSeconds, width, height);
  const first = round((points[0].elapsedSeconds / totalSeconds) * width);
  const last = round((points[points.length - 1].elapsedSeconds / totalSeconds) * width);
  const middle = height / 2;
  return `M${first} ${middle} ${line.replace('M', 'L')} L${last} ${middle} Z`;
}

/** One sentence for screen readers and the caption: where it started, ended and dipped. */
export function winSummary(points: readonly WinPoint[], home: string, away: string): string {
  if (points.length === 0) {
    return '';
  }
  const pct = (p: number) => `${Math.round(p * 100)}%`;
  const start = points[0].homeWinProbability;
  const end = points[points.length - 1].homeWinProbability;
  const low = points.reduce((a, b) => (b.homeWinProbability < a.homeWinProbability ? b : a));
  const high = points.reduce((a, b) => (b.homeWinProbability > a.homeWinProbability ? b : a));
  const winner = end >= 0.5 ? home : away;
  const worst = end >= 0.5 ? low : high;
  const worstChance = end >= 0.5 ? worst.homeWinProbability : 1 - worst.homeWinProbability;
  return (
    `${home} started at ${pct(start)} to win. ${winner}'s chances fell as low as ` +
    `${pct(worstChance)} (${periodLabel(worst.period)}, ${worst.clock}) before they won.`
  );
}

/** Court size in feet: 50 wide, and half the 94-foot floor long. */
export const COURT = { width: 50, length: 47 };
/** The basket is 5.25 feet in from the baseline (its centre, 4 ft to the backboard). */
export const BASKET_FROM_BASELINE = 5.25;

/**
 * A shot's spot on the half court, in feet with the baseline at the top: the API measures
 * y from the basket, so add the basket's distance from the baseline. Shots without a spot,
 * or from beyond half court (end-of-quarter heaves), aren't drawn.
 */
export function courtPoint(shot: Shot): { x: number; y: number } | null {
  if (shot.xFt === null || shot.yFt === null) {
    return null;
  }
  const y = shot.yFt + BASKET_FROM_BASELINE;
  if (y < 0 || y > COURT.length || shot.xFt < 0 || shot.xFt > COURT.width) {
    return null;
  }
  return { x: round(shot.xFt), y: round(y) };
}

/** "17 of 38 · 45%" for a set of shots; an empty set says so. */
export function shootingLine(shots: readonly Shot[]): string {
  if (shots.length === 0) {
    return 'No shots';
  }
  const made = shots.filter((s) => s.made).length;
  return `${made} of ${shots.length} · ${Math.round((made / shots.length) * 100)}%`;
}

/**
 * Both teams in their primary colors, unless those look alike (Lakers and Nuggets gold):
 * then the visitors switch to their secondary color, so the charts stay readable.
 */
export function gameSides(home: string, away: string): { home: TeamSide; away: TeamSide } {
  const homeColors = teamColors(home);
  const awayColors = teamColors(away);
  const clash = colorDistance(homeColors.primary, awayColors.primary) < 90;
  return {
    home: { abbreviation: home, color: homeColors.primary },
    away: {
      abbreviation: away,
      color: clash ? awayColors.secondary : awayColors.primary,
    },
  };
}

/** How far apart two #rrggbb colors are, 0 (the same) to about 441 (black and white). */
export function colorDistance(a: string, b: string): number {
  const rgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const [x, y] = [rgb(a), rgb(b)];
  return Math.hypot(x[0] - y[0], x[1] - y[1], x[2] - y[2]);
}

function round(n: number): number {
  return Math.round(n * 100) / 100 + 0;
}
