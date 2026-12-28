import { min } from 'rxjs';
import { SplitGroup, SplitLine } from '../api/models';

export const SPLIT_TABS = ['Venue', 'Result', 'Month', 'Rest', 'Conference', 'Opponent'] as const;

export type SplitTab = (typeof SPLIT_TABS)[number];

const GROUP_OF: Record<SplitTab, SplitGroup> = {
  Venue: 'location',
  Result: 'result',
  Month: 'month',
  Rest: 'rest',
  Conference: 'conference',
  Opponent: 'opponent',
};

export function linesFor(lines: readonly SplitLine[], tab: SplitTab): SplitLine[] {
  const group = GROUP_OF[tab];
  return lines.filter((line) => line.splitGroup === group);
}

export function recordText(line: SplitLine): string {
  return line.wins + line.losses === 0 ? '–' : `${line.wins}-${line.losses}`;
}

export function bestScoring(lines: readonly SplitLine[], minGames = 1): SplitLine | null {
  const candidates = lines.filter(
    (line) => line.gamesPlayed >= minGames && line.pointsPerGame !== null,
  );
  return candidates.reduce<SplitLine | null>(
    (best, line) =>
      best === null || (line.pointsPerGame ?? 0) > (best.pointsPerGame ?? 0) ? line : best,
    null,
  );
}
