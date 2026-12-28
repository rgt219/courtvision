import { GameLogLine } from '../api/models';
import { madeOf } from '../games/box-score';

export function latestLine(lines: readonly GameLogLine[]): GameLogLine | null {
  return lines.at(-1) ?? null;
}

export function resultText(line: GameLogLine): string | null {
  if (line.teamScore === null || line.opponentScore === null) {
    return null;
  }

  const result = line.teamScore > line.opponentScore ? 'W' : 'L';
  return `${result} ${line.teamScore}-${line.opponentScore}`;
}

export function boxLine(line: GameLogLine): string {
  const stats: [number | null, string][] = [
    [line.pts, 'PTS'],
    [line.reb, 'REB'],
    [line.ast, 'AST'],
    [line.stl, 'STL'],
    [line.blk, 'BLK'],
    [line.turnover, 'TO'],
  ];

  return stats.map(([value, label]) => `${value ?? '–'} ${label}`).join(' · ');
}

export function shootingLine(line: GameLogLine): string {
  return [
    `${madeOf(line.fgm, line.fga)} FG`,
    `${madeOf(line.fg3m, line.fg3a)} 3P`,
    `${madeOf(line.ftm, line.fta)} FT`,
  ].join(' · ');
}
