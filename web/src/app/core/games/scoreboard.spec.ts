import { Game } from '../api/models';
import {
  addDays,
  closeness,
  gameLabel,
  gameState,
  homeShare,
  isIsoDate,
  longDate,
  nightSummary,
  orderGames,
  tipLabel,
  weekAround,
  winnerSide,
} from './scoreboard';
const CLE = { id: 6, abbreviation: 'CLE', fullName: 'Cleveland Cavaliers' };
const NYK = { id: 20, abbreviation: 'NYK', fullName: 'New York Knicks' };
function game(
  id: number,
  status: string | null,
  visitor: number | null,
  home: number | null,
): Game {
  return {
    id,
    date: '2025-12-25',
    season: 2025,
    postseason: false,
    status,
    homeTeam: NYK,
    homeTeamScore: home,
    visitorTeam: CLE,
    visitorTeamScore: visitor,
  };
}
const CLOSE = game(1, 'Final', 124, 126); // won by 2
const ROUT = game(2, 'Final', 98, 131); // won by 33
const NORMAL = game(3, 'Final', 117, 107); // won by 10
const LIVE = game(4, '3rd Qtr', 70, 64);
const LATER = game(5, '2025-12-26T01:00:00Z', null, null);
describe('dates', () => {
  it('checks the URL date', () => {
    expect(isIsoDate('2025-12-25')).toBe(true);
    expect(isIsoDate('12/25/2025')).toBe(false);
    expect(isIsoDate(undefined)).toBe(false);
  });
  it('adds days across months and years', () => {
    expect(addDays('2025-12-30', 3)).toBe('2026-01-02');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });
  it('builds a week with the chosen day in the middle', () => {
    const week = weekAround('2025-12-25');
    expect(week.map((d) => d.day)).toEqual([22, 23, 24, 25, 26, 27, 28]);
    expect(week[3]).toEqual({ date: '2025-12-25', weekday: 'Thu', day: 25, month: 'Dec' });
  });
  it('spells out the heading', () => {
    expect(longDate('2025-12-25')).toBe('Thursday, December 25, 2025');
  });
  it('turns a tip-off timestamp into Eastern time', () => {
    expect(tipLabel('2025-12-26T01:00:00Z')).toBe('8:00 PM ET');
    expect(tipLabel('7:30 PM ET')).toBe('7:30 PM ET');
    expect(tipLabel(null)).toBe('Time TBD');
  });
});
describe('gameState', () => {
  it('reads the status', () => {
    expect(gameState(CLOSE)).toBe('final');
    expect(gameState(game(9, 'Final/OT', 120, 118))).toBe('final');
    expect(gameState(LIVE)).toBe('live');
    expect(gameState(game(9, 'Halftime', 50, 52))).toBe('live');
    expect(gameState(LATER)).toBe('scheduled');
  });
});
describe('winnerSide', () => {
  it('names the side with more points, once the game is over', () => {
    expect(winnerSide(CLOSE)).toBe('home');
    expect(winnerSide(NORMAL)).toBe('visitor');
    expect(winnerSide(LIVE)).toBeNull();
  });
});
describe('homeShare', () => {
  it('is the home share of all points so far', () => {
    expect(homeShare(game(9, 'Final', 100, 100))).toBe(0.5);
    expect(homeShare(LIVE)).toBeCloseTo(64 / 134);
    expect(homeShare(LATER)).toBeNull();
  });
});
describe('closeness', () => {
  it('tags only finished games at the extremes', () => {
    expect(closeness(CLOSE)).toBe('Nail-biter');
    expect(closeness(ROUT)).toBe('Blowout');
    expect(closeness(NORMAL)).toBeNull();
    expect(closeness(game(9, '4th Qtr', 99, 100))).toBeNull(); // close, but not over
  });
});
describe('orderGames', () => {
  const night = [ROUT, LATER, CLOSE, NORMAL];
  it('keeps the API order for tip-off', () => {
    expect(orderGames(night, 'Tip-off').map((g) => g.id)).toEqual([2, 5, 1, 3]);
  });
  it('puts the closest finals first and unfinished games last', () => {
    expect(orderGames(night, 'Closest').map((g) => g.id)).toEqual([1, 3, 2, 5]);
  });
  it('sorts by total points', () => {
    expect(orderGames(night, 'Most points').map((g) => g.id)).toEqual([1, 2, 3, 5]);
  });
  it('never reorders the array it was given', () => {
    orderGames(night, 'Closest');
    expect(night.map((g) => g.id)).toEqual([2, 5, 1, 3]);
  });
});
describe('nightSummary', () => {
  it('counts the night', () => {
    const summary = nightSummary([ROUT, LATER, CLOSE, NORMAL]);
    expect(summary).toEqual({ games: 4, finals: 3, nailBiters: 1, points: 703, closest: CLOSE });
  });
});
describe('gameLabel', () => {
  it('reads like a sentence', () => {
    expect(gameLabel(CLOSE)).toBe('Final: Cleveland Cavaliers 124, at New York Knicks 126');
    expect(gameLabel(LIVE)).toBe('Live, 3rd Qtr: Cleveland Cavaliers 70, at New York Knicks 64');
    expect(gameLabel(LATER)).toBe('8:00 PM ET: Cleveland Cavaliers, at New York Knicks');
  });
});
