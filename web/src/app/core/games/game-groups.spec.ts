import { TeamGame } from './team-games';
import { groupByMonth, monthStarts, runningRecord, scoreLine } from './game-groups';
const MEM = { id: 15, abbreviation: 'MEM', fullName: 'Memphis Grizzlies' };
function game(id: number, date: string, result: 'W' | 'L' | null, us = 110, them = 100): TeamGame {
  return {
    id,
    date,
    home: true,
    opponent: MEM,
    postseason: false,
    result,
    teamScore: result ? us : null,
    opponentScore: result ? them : null,
    margin: result ? us - them : null,
  };
}
const SEASON = [
  game(1, '2025-10-23', 'W', 136, 119),
  game(2, '2025-10-25', 'L', 114, 115),
  game(3, '2025-11-01', 'W'),
  game(4, '2025-11-03', null), // not played yet
];
describe('scoreLine', () => {
  it('shows the result and our score first', () => {
    expect(scoreLine(SEASON[0])).toBe('W 136–119');
    expect(scoreLine(SEASON[1])).toBe('L 114–115');
  });
  it('is empty for a game that has not been played', () => {
    expect(scoreLine(SEASON[3])).toBe('');
  });
});
describe('groupByMonth', () => {
  const months = groupByMonth(SEASON);
  it('keeps months in order, with readable labels', () => {
    expect(months.map((m) => m.label)).toEqual(['October 2025', 'November 2025']);
  });
  it('puts each game in its month and counts the record', () => {
    expect(months[0].games.map((g) => g.id)).toEqual([1, 2]);
    expect(months[0].record).toEqual({ wins: 1, losses: 1 });
    expect(months[1].record).toEqual({ wins: 1, losses: 0 }); // the unplayed game counts for neither;
  });
});
describe('runningRecord', () => {
  it('tracks the record after each played game', () => {
    expect(runningRecord(SEASON)).toEqual([
      { wins: 1, losses: 0, diff: 1 },
      { wins: 1, losses: 1, diff: 0 },
      { wins: 2, losses: 1, diff: 1 },
    ]);
  });
});
describe('monthStarts', () => {
  it('marks the first played game of each month', () => {
    expect(monthStarts(SEASON)).toEqual([
      { index: 0, label: 'Oct' },
      { index: 2, label: 'Nov' },
    ]);
  });
});
