import { GameLogLine } from '../../core/api/models';
import { BAR_WIDTH, SLOT, bestGameIndex, chartTop, gameLogGeometry } from './game-log-geometry';
function line(pts: number | null, gameScore: number | null, ptsLast5: number | null): GameLogLine {
  return {
    gameNumber: 1,
    gameDate: '2025-10-22',
    opponent: 'LAL',
    opponentId: 14,
    home: true,
    minutes: '34:12',
    pts,
    reb: 10,
    ast: 8,
    stl: 1,
    blk: 1,
    turnover: 3,
    fgm: 10,
    fga: 18,
    gameScore,
    ptsLast5,
    gameId: 501,
    teamScore: 120,
    opponentScore: 110,
    fg3m: 2,
    fg3a: 5,
    ftm: 4,
    fta: 5,
  };
}
describe('chartTop', () => {
  it('rounds up to the next 10', () => {
    expect(chartTop(31)).toBe(40);
    expect(chartTop(40)).toBe(40);
  });
  it('is at least 10, so an all-zero log still has a scale', () => {
    expect(chartTop(0)).toBe(10);
  });
});
describe('bestGameIndex', () => {
  it('finds the highest Game Score and keeps the first on a tie', () => {
    expect(bestGameIndex([line(20, 15, null), line(30, 28.4, null), line(30, 28.4, null)])).toBe(1);
  });
  it('is null when there is nothing to compare', () => {
    expect(bestGameIndex([])).toBeNull();
    expect(bestGameIndex([line(null, null, null)])).toBeNull();
  });
});
describe('gameLogGeometry', () => {
  const lines = [line(20, 15, null), line(40, 30, null), line(10, 5, 25)];
  const chart = gameLogGeometry(lines, 100);

  it('scales bars so the top of the chart is the rounded-up max', () => {
    expect(chart.top).toBe(40);
    expect(chart.bars[1]).toEqual({ x: SLOT, y: 0, height: 100 });
    expect(chart.bars[0]).toEqual({ x: 0, y: 50, height: 50 });
  });
  it('starts the trend line at the first game that has a 5-game average', () => {
    expect(chart.trend).toBe(`M${2 * SLOT + BAR_WIDTH / 2} 37.5`);
  });
  it('marks the best game and sizes the drawing to fit every bar', () => {
    expect(chart.best).toBe(1);
    expect(chart.width).toBe(2 * SLOT + BAR_WIDTH);
  });
});
