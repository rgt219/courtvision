import { GameLogLine } from '../api/models';
import { boxLine, latestLine, resultText, shootingLine } from './latest-game';
function game(
  gameNumber: number,
  gameDate: string,
  extra: Partial<GameLogLine> = {},
): GameLogLine {
  return {
    gameNumber,
    gameDate,
    opponent: 'LAL',
    opponentId: 14,
    home: true,
    minutes: '34:10',
    pts: 27,
    reb: 13,
    ast: 11,
    stl: 2,
    blk: 1,
    turnover: 3,
    fgm: 11,
    fga: 19,
    gameScore: 26.1,
    ptsLast5: null,
    gameId: 500 + gameNumber,
    teamScore: 120,
    opponentScore: 110,
    fg3m: 2,
    fg3a: 6,
    ftm: 3,
    fta: 4,
    ...extra,
  };
}
describe('latestLine', () => {
  it('is the last line, because the log comes oldest first', () => {
    const log = [game(1, '2025-10-22'), game(2, '2025-10-24')];
    expect(latestLine(log)?.gameNumber).toBe(2);
  });
  it('is null for an empty log', () => {
    expect(latestLine([])).toBeNull();
  });
});
describe('resultText', () => {
  it('puts his team first, for a win and a loss', () => {
    expect(resultText(game(1, '2025-10-22'))).toBe('W 120-110');
    expect(resultText(game(1, '2025-10-22', { teamScore: 99, opponentScore: 104 }))).toBe(
      'L 99-104',
    );
  });
  it('is null when the score is missing', () => {
    expect(resultText(game(1, '2025-10-22', { teamScore: null }))).toBeNull();
  });
});
describe('boxLine', () => {
  it('lists the counting stats, a dash for anything missing', () => {
    expect(boxLine(game(1, '2025-10-22', { blk: null }))).toBe(
      '27 PTS · 13 REB · 11 AST · 2 STL · – BLK · 3 TO',
    );
  });
});
describe('shootingLine', () => {
  it('gives made-attempted for field goals, threes and free throws', () => {
    expect(shootingLine(game(1, '2025-10-22'))).toBe('11-19 FG · 2-6 3P · 3-4 FT');
  });
});
