import { VsTeamGame, VsTeamLine } from '../api/models';
import { bestGameIndex, careerLine, recordText, resultText } from './head-to-head';

const CAREER: VsTeamLine = {
  season: null,
  gamesPlayed: 12,
  wins: 8,
  losses: 4,
  minutesPerGame: 34.1,
  pointsPerGame: 23.4,
  reboundsPerGame: 11.4,
  assistsPerGame: 7,
  fieldGoalPct: 55.2,
  threePointPct: 35,
  freeThrowPct: 81.3,
  trueShootingPct: 62.4,
};

function game(gameId: number, gameScore: number | null): VsTeamGame {
  return {
    gameId,
    gameDate: '2025-10-22',
    season: 2025,
    home: true,
    result: 'W',
    teamScore: 120,
    opponentScore: 110,
    minutes: '34:12',
    pts: 30,
    reb: 12,
    ast: 10,
    stl: 2,
    blk: 1,
    turnover: 3,
    fgm: 10,
    fga: 20,
    fg3m: 2,
    fg3a: 6,
    ftm: 8,
    fta: 10,
    gameScore,
  };
}

describe('head-to-head text', () => {
  it('writes the record and the career line', () => {
    expect(recordText(CAREER)).toBe('8-4');
    expect(careerLine(CAREER)).toBe('12 GP · 23.4 PTS · 11.4 REB · 7.0 AST');
  });

  it('shows a dash for averages that are missing', () => {
    const none = { ...CAREER, gamesPlayed: 0, pointsPerGame: null };
    expect(careerLine(none)).toContain('0 GP · – PTS');
  });

  it('puts his own team score first', () => {
    expect(resultText(game(1, 20))).toBe('W 120-110');
  });
});

describe('bestGameIndex', () => {
  it('finds the highest Game Score, skipping missing ones', () => {
    const games = [game(1, 18.2), game(2, null), game(3, 31.5), game(4, 9)];
    expect(bestGameIndex(games)).toBe(2);
  });

  it('is -1 with no games', () => {
    expect(bestGameIndex([])).toBe(-1);
  });
});
