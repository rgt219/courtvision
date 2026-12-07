export interface MarginBar {
  x: number;
  y: number;
  height: number;
  won: boolean;
}
export const BAR_WIDTH = 8;
export const BAR_GAP = 3;
/**
 * Lays out one bar per game around a middle line: wins go up, losses go down,
 * scaled so the biggest margin reaches the edge. Pure math, so it's unit-tested.
 */
export function marginBars(margins: readonly number[], chartHeight: number): MarginBar[] {
  const middle = chartHeight / 2;
  const biggest = Math.max(1, ...margins.map(Math.abs));
  const scale = (middle - 4) / biggest;
  return margins.map((margin, i) => {
    const height = Math.max(2, Math.abs(margin) * scale);
    return {
      x: i * (BAR_WIDTH + BAR_GAP),
      y: margin >= 0 ? middle - height : middle,
      height,
      won: margin > 0,
    };
  });
}
