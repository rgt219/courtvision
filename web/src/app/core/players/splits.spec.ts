import { SplitGroup, SplitLine } from '../api/models';
import { bestScoring, linesFor, recordText } from './splits';
function split(
  splitGroup: SplitGroup,
  label: string,
  gamesPlayed: number,
  pointsPerGame: number | null,
  extra: Partial<SplitLine> = {},
): SplitLine {
  return {
    splitGroup,
    label,
    sortOrder: 0,
    gamesPlayed,
    wins: 0,
    losses: 0,
    minutesPerGame: 34.0,
    pointsPerGame,
    reboundsPerGame: 5.0,
    assistsPerGame: 6.0,
    fieldGoalPct: 52.0,
    threePointPct: 38.0,
    freeThrowPct: 90.0,
    trueShootingPct: 64.0,
    ...extra,
  };
}
const SPLITS: SplitLine[] = [
  split('location', 'Home', 15, 33.1, { wins: 12, losses: 3 }),
  split('location', 'Away', 15, 29.4, { wins: 10, losses: 5 }),
  split('month', 'October', 5, 30.2),
  split('month', 'November', 14, 32.8),
  split('month', 'December', 11, 31.0),
];
describe('linesFor', () => {
  it("keeps one tab's lines, in the order given", () => {
    expect(linesFor(SPLITS, 'Month').map((line) => line.label)).toEqual([
      'October',
      'November',
      'December',
    ]);
  });
  it('maps each tab to its group', () => {
    expect(linesFor(SPLITS, 'Venue')).toHaveLength(2);
    expect(linesFor(SPLITS, 'Opponent')).toEqual([]);
  });
});
describe('recordText', () => {
  it('gives wins and losses', () => {
    expect(recordText(SPLITS[0])).toBe('12-3');
  });
  it('shows a dash when no game had a final score', () => {
    expect(recordText(SPLITS[2])).toBe('–');
  });
});
describe('bestScoring', () => {
  it('finds the line with the most points', () => {
    expect(bestScoring(SPLITS)?.label).toBe('Home');
  });
  it('skips lines with too few games', () => {
    const months = linesFor(SPLITS, 'Month');
    expect(bestScoring([split('month', 'April', 2, 40.0), ...months], 3)?.label).toBe(
      'November',
    );
  });
  it('keeps the earlier line on a tie, and skips missing values', () => {
    const tied = [split('rest', '1 day', 4, 28.0), split('rest', '2 days', 4, 28.0)];
    expect(bestScoring(tied)?.label).toBe('1 day');
    expect(bestScoring([split('rest', '3+ days', 4, null)])).toBeNull();
  });
});
