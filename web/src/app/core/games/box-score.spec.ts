import { BoxScoreLine } from '../api/models';
import {
  columnBest,
  fourFactors,
  gameScore,
  madeOf,
  pctOf,
  pointsMix,
  minutesLabel,
  secondsOf,
  standout,
  teamBox,
  totalsOf,
} from './box-score';
// Test data: real names, made-up lines (small, so you can check the sums by hand).
// prettier-ignore
function line(playerId: number, playerName: string, team: string, minutes: string | null,
[pts, reb, oreb, dreb, ast, stl, blk, turnover, pf, fgm, fga, fg3m, fg3a, ftm, fta]: (number |
null)[]): BoxScoreLine {
return { playerId, playerName, team, minutes, pts, reb, oreb, dreb, ast, stl, blk, turnover, pf,
fgm, fga, fg3m, fg3a, ftm, fta };
}
// pts reb or dr ast stl blk to pf fgm fga 3m 3a ftm fta
const BRUNSON = line(
  1,
  'Jalen Brunson',
  'NYK',
  '36:40',
  [34, 4, 1, 3, 8, 1, 0, 3, 2, 12, 24, 4, 9, 6, 7],
);
const TOWNS = line(
  2,
  'Karl-Anthony Towns',
  'NYK',
  '34:02',
  [21, 13, 4, 9, 2, 0, 1, 2, 4, 8, 15, 2, 5, 3, 4],
);
const BENCH = line(3, 'Guerschon Yabusele', 'NYK', null, Array(15).fill(null));
const MITCHELL = line(
  4,
  'Donovan Mitchell',
  'CLE',
  '37:15',
  [30, 5, 0, 5, 6, 2, 0, 4, 3, 10, 23, 5, 12, 5, 6],
);
const MOBLEY = line(
  5,
  'Evan Mobley',
  'CLE',
  '33:48',
  [18, 11, 3, 8, 3, 1, 3, 1, 2, 8, 13, 0, 1, 2, 4],
);
const LINES = [MITCHELL, MOBLEY, BRUNSON, TOWNS, BENCH];
describe('minutesLabel', () => {
  it('drops the seconds when there are none', () => {
    expect(minutesLabel('26:00')).toBe('26');
  });
  it('keeps real seconds, two digits', () => {
    expect(minutesLabel('34:05')).toBe('34:05');
  });
  it('shows a dash for no minutes', () => {
    expect(minutesLabel(null)).toBe('–');
    expect(minutesLabel('0:00')).toBe('–');
  });
});

describe('secondsOf', () => {
  it('reads minutes:seconds', () => {
    expect(secondsOf('34:12')).toBe(2052);
    expect(secondsOf('5:07')).toBe(307);
  });
  it('treats a missing time as zero', () => {
    expect(secondsOf(null)).toBe(0);
    expect(secondsOf('0:00')).toBe(0);
  });
});
describe('totalsOf', () => {
  it('adds every stat, counting null as 0', () => {
    const nyk = totalsOf([BRUNSON, TOWNS, BENCH]);
    expect(nyk.pts).toBe(55);
    expect(nyk.reb).toBe(17);
    expect(nyk.fgm).toBe(20);
    expect(nyk.fga).toBe(39);
    expect(nyk.turnover).toBe(5);
  });
  it('is all zeros for no lines', () => {
    expect(totalsOf([]).pts).toBe(0);
  });
});
describe('pointsMix', () => {
  it('splits points into twos, threes and free throws', () => {
    expect(pointsMix(totalsOf([BRUNSON, TOWNS]))).toEqual({ twos: 28, threes: 18, freeThrows: 9 });
  });
  it('adds back up to the points', () => {
    const totals = totalsOf([MITCHELL, MOBLEY]);
    const mix = pointsMix(totals);
    expect(mix.twos + mix.threes + mix.freeThrows).toBe(totals.pts);
  });
});
describe('fourFactors', () => {
  const nyk = totalsOf([BRUNSON, TOWNS]);
  const cle = totalsOf([MITCHELL, MOBLEY]);
  it('works out each factor as a percentage', () => {
    expect(fourFactors(nyk, cle)).toEqual({ efg: 59.0, tov: 10.2, orb: 27.8, ftr: 23.1 });
    expect(fourFactors(cle, nyk)).toEqual({ efg: 56.9, tov: 11.0, orb: 20.0, ftr: 19.4 });
  });
  it('gives 0 instead of dividing by zero', () => {
    expect(fourFactors(totalsOf([]), totalsOf([]))).toEqual({ efg: 0, tov: 0, orb: 0, ftr: 0 });
  });
});
describe('teamBox', () => {
  it('keeps one team, and splits out who did not play', () => {
    const box = teamBox(LINES, 'NYK');
    expect(box.players.map((p) => p.playerName)).toEqual(['Jalen Brunson', 'Karl-Anthony Towns']);
    expect(box.dnp.map((p) => p.playerName)).toEqual(['Guerschon Yabusele']);
    expect(box.totals.pts).toBe(55);
  });
});
describe('gameScore and standout', () => {
  it('scores a whole line', () => {
    expect(gameScore(BRUNSON)).toBe(26.0);
    expect(gameScore(MOBLEY)).toBe(19.2);
  });
  it('picks the best line on either team', () => {
    expect(standout(LINES)?.playerName).toBe('Jalen Brunson');
    expect(standout([])).toBeNull();
  });
});
describe('small helpers', () => {
  it('finds the best value in each column', () => {
    expect(columnBest([BRUNSON, TOWNS], ['pts', 'reb', 'blk', 'stl'])).toEqual({
      pts: 34,
      reb: 13,
      blk: 1,
      stl: 1,
    });
    expect(columnBest([MITCHELL], ['blk'])).toEqual({}); // 0 is nobody's best
  });
  it('formats shooting', () => {
    expect(madeOf(12, 24)).toBe('12-24');
    expect(madeOf(null, null)).toBe('0-0');
    expect(pctOf(9, 17)).toBe(52.9);
    expect(pctOf(0, 0)).toBeNull();
  });
});
