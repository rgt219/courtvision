import { SeasonAverages, SplitLine } from '../api/models';
import { Comparison } from './season-vs-career';
import { SummaryFacts, summaryParagraph } from './summary';
const AVERAGES: SeasonAverages = {
  gamesPlayed: 30,
  minutesPerGame: 34.0,
  pointsPerGame: 31.2,
  reboundsPerGame: 5.4,
  assistsPerGame: 6.1,
  stealsPerGame: 1.9,
  blocksPerGame: 0.9,
  turnoversPerGame: 2.2,
  fieldGoalPct: 53.0,
  threePointPct: 37.0,
  freeThrowPct: 90.0,
  trueShootingPct: 64.0,
  effectiveFgPct: 58.0,
  pointsPer36: 33.0,
};
function points(change: number | null): Comparison[] {
  return [{ label: 'Points', season: 31.2, career: 25.0, change }];
}
function split(
  splitGroup: SplitLine['splitGroup'],
  label: string,
  games: number,
  pts: number,
): SplitLine {
  return {
    splitGroup,
    label,
    sortOrder: 0,
    gamesPlayed: games,
    wins: 0,
    losses: 0,
    minutesPerGame: null,
    pointsPerGame: pts,
    reboundsPerGame: null,
    assistsPerGame: null,
    fieldGoalPct: null,
    threePointPct: null,
    freeThrowPct: null,
    trueShootingPct: null,
  };
}
const FACTS: SummaryFacts = {
  name: 'Shai Gilgeous-Alexander',
  seasonText: '2026-27',
  current: true,
  averages: AVERAGES,
  comparison: null,
  splits: [],
};
describe('summaryParagraph', () => {
  it('starts with his averages, in the present tense for this season', () => {
    expect(summaryParagraph(FACTS)).toBe(
      'Shai Gilgeous-Alexander is averaging 31.2 points, 5.4 rebounds and 6.1 assists ' +
        'in 30 games this season.',
    );
  });
  it('uses the past tense, and names the season, for a past season', () => {
    expect(summaryParagraph({ ...FACTS, current: false, seasonText: '2019-20' })).toBe(
      'Shai Gilgeous-Alexander averaged 31.2 points, 5.4 rebounds and 6.1 assists ' +
        'in 30 games in 2019-20.',
    );
  });
  it('compares his scoring with his career when the gap is a point or more', () => {
    expect(summaryParagraph({ ...FACTS, comparison: points(6.2) })).toContain(
      "That's 6.2 points above his career average.",
    );
    expect(summaryParagraph({ ...FACTS, comparison: points(-1.5) })).toContain(
      "That's 1.5 points below his career average.",
    );
    expect(summaryParagraph({ ...FACTS, comparison: points(0.4) })).toContain(
      "That's right around his career average.",
    );
  });
  it('mentions home and away only when the gap is two points or more', () => {
    const big = [split('location', 'Home', 15, 33.6), split('location', 'Away', 15, 28.8)];
    expect(summaryParagraph({ ...FACTS, splits: big })).toContain(
      'He scores 4.8 more at home (33.6 at home, 28.8 away).',
    );
    const small = [split('location', 'Home', 15, 31), split('location', 'Away', 15, 30)];
    expect(summaryParagraph({ ...FACTS, splits: small })).not.toContain('at home');
  });
  it('names his best month, with at least three games, when there are two or more', () => {
    const months = [
      split('month', 'October', 2, 40.0),
      split('month', 'November', 14, 32.8),
      split('month', 'December', 12, 30.1),
    ];
    expect(summaryParagraph({ ...FACTS, splits: months })).toContain(
      'His best month so far is November: 32.8 points in 14 games.',
    );
    const oneMonth = months.slice(1, 2);
    expect(summaryParagraph({ ...FACTS, splits: oneMonth })).not.toContain('month');
  });
  it('writes "1 game" for a single game', () => {
    const one = { ...AVERAGES, gamesPlayed: 1 };
    const text = summaryParagraph({ ...FACTS, averages: one });
    expect(text).toContain('in 1 game this season');
  });
});
