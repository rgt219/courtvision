import { GameLogLine } from '../../core/api/models';
export const SLOT = 12;
export const BAR_WIDTH = 8;

export interface PointsBar {
  x: number;
  y: number;
  height: number;
}
export interface GameLogGeometry {
  width: number;
  top: number;
  bars: PointsBar[];
  trend: string;
  best: number | null;
}
export function chartTop(maxPoints: number): number {
  return Math.max(10, Math.ceil(maxPoints / 10) * 10);
}

export function bestGameIndex(lines: readonly GameLogLine[]): number | null {
  let best: number | null = null;
  lines.forEach((line, i) => {
    if (line.gameScore && (best == null || line.gameScore > lines[best].gameScore!)) {
      best = i;
    }
  });
  return best;
}
export function gameLogGeometry(lines: readonly GameLogLine[], height: number): GameLogGeometry {
  const top = chartTop(Math.max(0, ...lines.map((line) => line.pts ?? 0)));
  const yOf = (points: number) => height - (points / top) * height;
  const bars = lines.map((line, i) => {
    const y = yOf(line.pts ?? 0);
    return { x: i * SLOT, y, height: height - y };
  });
  // "M" moves the pen, "L" draws a line to the next point; a gap in the data lifts the pen.
  let trend = '';
  let penDown = false;
  lines.forEach((line, i) => {
    if (line.ptsLast5 === null) {
      penDown = false;
      return;
    }
    const x = i * SLOT + BAR_WIDTH / 2; // the middle of the bar
    trend += `${penDown ? 'L' : 'M'}${x} ${round(yOf(line.ptsLast5))} `;
    penDown = true;
  });
  return {
    width: Math.max(SLOT, lines.length * SLOT - (SLOT - BAR_WIDTH)),
    top,
    bars,
    trend: trend.trim(),
    best: bestGameIndex(lines),
  };
}
function round(value: number): number {
  return Math.round(value * 10) / 10;
}
