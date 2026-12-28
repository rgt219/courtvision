import { SeasonAverages, SplitLine } from '../api/models';
import { Comparison } from './season-vs-career';
import { bestScoring, linesFor } from './splits';

export interface SummaryFacts {
  name: string;
  seasonText: string;
  current: boolean;
  averages: SeasonAverages;
  comparison: Comparison[] | null;
  splits: readonly SplitLine[];
}

function one(value: number | null): string {
  return value === null ? '–' : value.toFixed(1);
}

export function summaryParagraph(facts: SummaryFacts): string {
  const { name, current, averages: a } = facts;
  const when = current ? 'this season' : `in ${facts.seasonText}`;
  const games = a.gamesPlayed === 1 ? '1 game' : `${a.gamesPlayed} games`;
  const sentences = [
    `${name} ${current ? 'is averaging' : 'averaged'} ${one(a.pointsPerGame)} points, ` +
      `${one(a.reboundsPerGame)} rebounds and ${one(a.assistsPerGame)} assists ` +
      `in ${games} ${when}.`,
  ];
  const points = facts.comparison?.find((row) => row.label === 'Points')?.change ?? null;
  if (points !== null) {
    sentences.push(
      Math.abs(points) < 1
        ? `That's right around his career average.`
        : `That's ${one(Math.abs(points))} points ${points > 0 ? 'above' : 'below'} ` +
            `his career average.`,
    );
  }
  const venue = linesFor(facts.splits, 'Venue');
  const home = venue.find((line) => line.label === 'Home')?.pointsPerGame ?? null;
  const away = venue.find((line) => line.label === 'Away')?.pointsPerGame ?? null;
  if (home !== null && away !== null) {
    const gap = home - away;
    if (Math.abs(gap) >= 2) {
      sentences.push(
        `He ${current ? 'scores' : 'scored'} ${one(Math.abs(gap))} more ` +
          `${gap > 0 ? 'at home' : 'on the road'} ` +
          `(${one(home)} at home, ${one(away)} away).`,
      );
    }
  }
  const months = linesFor(facts.splits, 'Month');
  const best = months.length > 1 ? bestScoring(months, 3) : null;
  if (best) {
    sentences.push(
      `His best month ${current ? 'so far is' : 'was'} ${best.label}: ` +
        `${one(best.pointsPerGame)} points in ${best.gamesPlayed} games.`,
    );
  }
  return sentences.join(' ');
}
