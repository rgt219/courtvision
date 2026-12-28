import { CareerLine, SeasonAverages } from '../api/models';
import { changeText, compareToCareer } from './season-vs-career';
const SEASON: SeasonAverages = {
  gamesPlayed: 30,
  minutesPerGame: 35.0,
  pointsPerGame: 29.6,
  reboundsPerGame: 12.0,
  assistsPerGame: 10.2,
  stealsPerGame: 1.4,
  blocksPerGame: 0.7,
  turnoversPerGame: 3.1,
  fieldGoalPct: 57.0,
  threePointPct: 40.0,
  freeThrowPct: 81.0,
  trueShootingPct: 66.3,
  effectiveFgPct: 61.0,
  pointsPer36: 30.4,
};
const CAREER: CareerLine = {
  season: null,
  team: null,
  gamesPlayed: 800,
  points: 17000,
  rebounds: 8800,
  assists: 5600,
  minutesPerGame: 31.2,
  pointsPerGame: 21.2,
  reboundsPerGame: 11.0,
  assistsPerGame: 7.0,
  stealsPerGame: 1.4,
  blocksPerGame: 0.8,
  fieldGoalPct: 55.0,
  threePointPct: 34.0,
  freeThrowPct: 82.0,
  trueShootingPct: null,
};
describe('compareToCareer', () => {
  const rows = compareToCareer(SEASON, CAREER);
  it('compares six stats, in order', () => {
    expect(rows.map((row) => row.label)).toEqual([
      'Points',
      'Rebounds',
      'Assists',
      'Steals',
      'Blocks',
      'TS%',
    ]);
  });
  it('gives both values and the change, to one decimal', () => {
    expect(rows[0]).toEqual({ label: 'Points', season: 29.6, career: 21.2, change: 8.4 });
    expect(rows[4].change).toBe(-0.1);
  });
  it('makes no change at all a plain zero', () => {
    expect(Object.is(rows[3].change, 0)).toBe(true);
  });
  it('has no change when either value is missing', () => {
    expect(rows[5]).toEqual({ label: 'TS%', season: 66.3, career: null, change: null });
  });
});
describe('changeText', () => {
  it('signs a rise, keeps a fall, and shows one decimal', () => {
    expect(changeText(8.4)).toBe('+8.4');
    expect(changeText(-0.1)).toBe('-0.1');
    expect(changeText(0)).toBe('0.0');
  });
  it('shows a dash when there is nothing to compare', () => {
    expect(changeText(null)).toBe('–');
  });
});
