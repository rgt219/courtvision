import { ImpactMetric, LeaderBoardRow, LeaderColumn, LeaderRow, PlayerImpact } from '../api/models';
import type { LeaderStat } from '../api/stats-api';

export interface Category {
  key: string;
  label: string;
  unit: string;
  blurb: string;
  column: LeaderColumn;
  stat?: LeaderStat;
  metric?: ImpactMetric;
  signed?: boolean;
}
export const CATEGORIES: Category[] = [
  {
    key: 'pts',
    label: 'Points',
    unit: 'PPG',
    blurb: 'Points per game',
    column: 'PTS',
    stat: 'PTS',
  },
  {
    key: 'reb',
    label: 'Rebounds',
    unit: 'RPG',
    blurb: 'Rebounds per game',
    column: 'REB',
    stat: 'REB',
  },
  {
    key: 'ast',
    label: 'Assists',
    unit: 'APG',
    blurb: 'Assists per game',
    column: 'AST',
    stat: 'AST',
  },
  {
    key: 'stl',
    label: 'Steals',
    unit: 'SPG',
    blurb: 'Steals per game',
    column: 'STL',
    stat: 'STL',
  },
  {
    key: 'blk',
    label: 'Blocks',
    unit: 'BPG',
    blurb: 'Blocks per game',
    column: 'BLK',
    stat: 'BLK',
  },
  {
    key: 'ts',
    label: 'True shooting',
    unit: '%',
    blurb: 'Points per shot, counting threes and free throws',
    column: 'TS',
    stat: 'TS',
  },
  {
    key: 'per',
    label: 'Player efficiency',
    unit: 'PER',
    blurb: 'Everything per minute; 15 is average',
    column: 'PER',
    metric: 'PER',
  },
  {
    key: 'bpm',
    label: 'Box plus/minus',
    unit: 'BPM',
    blurb: 'Points per 100 possessions above an average player',
    column: 'BPM',
    metric: 'BPM',
    signed: true,
  },
  {
    key: 'vorp',
    label: 'Value over replacement',
    unit: 'VORP',
    blurb: 'Season-long value over a bench-level player',
    column: 'VORP',
    metric: 'VORP',
  },
];
export interface RaceRow {
  rank: number;
  playerId: number;
  name: string;
  team: string | null;
  value: number;
}
export function fromLeaders(rows: readonly LeaderRow[]): RaceRow[] {
  return rows
    .filter((row) => row.statValue !== null)
    .map((row) => ({
      rank: row.standing,
      playerId: row.playerId,
      name: row.playerName,
      team: row.team,
      value: row.statValue!,
    }));
}
export function fromImpact(rows: readonly PlayerImpact[], metric: ImpactMetric): RaceRow[] {
  const field = metric.toLowerCase() as 'per' | 'bpm' | 'obpm' | 'dbpm' | 'vorp';
  const values = rows.map((row) => Math.round(row[field] * 10) / 10);
  return rows.map((row, i) => ({
    rank: values.indexOf(values[i]) + 1,
    playerId: row.playerId,
    name: row.player,
    team: row.team,
    value: values[i],
  }));
}
export function raceShares(rows: readonly RaceRow[]): number[] {
  const top = rows[0]?.value ?? 0;
  return rows.map((row) => (top > 0 ? Math.max(0, row.value) / top : 0));
}

export function leadBy(rows: readonly RaceRow[]): number | null {
  if (rows.length < 2) {
    return null;
  }
  return Math.round((rows[0].value - rows[1].value) * 10) / 10;
}

export interface TableColumn {
  key: LeaderColumn;
  label: string;
  title: string;
  field: keyof LeaderBoardRow;
  digits: number;
  group: 'base' | 'shooting' | 'impact';
}
export const TABLE_COLUMNS: TableColumn[] = [
  { key: 'GP', label: 'GP', title: 'Games played', field: 'gamesPlayed', digits: 0, group: 'base' },
  {
    key: 'MIN',
    label: 'MIN',
    title: 'Minutes per game',
    field: 'minutesPerGame',
    digits: 1,
    group: 'base',
  },
  {
    key: 'PTS',
    label: 'PTS',
    title: 'Points per game',
    field: 'pointsPerGame',
    digits: 1,
    group: 'base',
  },
  {
    key: 'REB',
    label: 'REB',
    title: 'Rebounds per game',
    field: 'reboundsPerGame',
    digits: 1,
    group: 'base',
  },
  {
    key: 'AST',
    label: 'AST',
    title: 'Assists per game',
    field: 'assistsPerGame',
    digits: 1,
    group: 'base',
  },
  {
    key: 'STL',
    label: 'STL',
    title: 'Steals per game',
    field: 'stealsPerGame',
    digits: 1,
    group: 'base',
  },
  {
    key: 'BLK',
    label: 'BLK',
    title: 'Blocks per game',
    field: 'blocksPerGame',
    digits: 1,
    group: 'base',
  },
  {
    key: 'FG',
    label: 'FG%',
    title: 'Field goal percentage',
    field: 'fieldGoalPct',
    digits: 1,
    group: 'shooting',
  },
  {
    key: 'FG3',
    label: '3P%',
    title: 'Three-point percentage',
    field: 'threePointPct',
    digits: 1,
    group: 'shooting',
  },
  {
    key: 'FT',
    label: 'FT%',
    title: 'Free throw percentage',
    field: 'freeThrowPct',
    digits: 1,
    group: 'shooting',
  },
  {
    key: 'TS',
    label: 'TS%',
    title: 'True shooting percentage',
    field: 'trueShootingPct',
    digits: 1,
    group: 'shooting',
  },
  {
    key: 'PER',
    label: 'PER',
    title: 'Player efficiency rating',
    field: 'per',
    digits: 1,
    group: 'impact',
  },
  { key: 'BPM', label: 'BPM', title: 'Box plus/minus', field: 'bpm', digits: 1, group: 'impact' },
  {
    key: 'VORP',
    label: 'VORP',
    title: 'Value over replacement player',
    field: 'vorp',
    digits: 1,
    group: 'impact',
  },
];
export type Direction = 'asc' | 'desc';
export type Position = 'G' | 'F' | 'C';
export interface TableQuery {
  sort: LeaderColumn;
  dir: Direction;
  position: Position | null;
  page: number;
  size: number;
}

export function parseColumn(value: string | undefined): LeaderColumn {
  const upper = value?.toUpperCase();
  return TABLE_COLUMNS.find((column) => column.key === upper)?.key ?? 'PTS';
}

export function parseDir(value: string | undefined): Direction {
  return value === 'asc' ? 'asc' : 'desc';
}

export function parsePosition(value: string | undefined): Position | null {
  const upper = value?.toUpperCase();
  return upper === 'G' || upper === 'F' || upper === 'C' ? upper : null;
}

export function parsePage(value: string | undefined): number {
  const n = Number(value);
  return Number.isInteger(n) && n >= 1 ? n : 1;
}

export function nextDir(sorted: LeaderColumn, dir: Direction, clicked: LeaderColumn): Direction {
  if (clicked !== sorted) {
    return 'desc';
  }
  return dir === 'desc' ? 'asc' : 'desc';
}

export function formatStat(value: number | null, digits = 1, signed = false): string {
  if (value === null) {
    return '–';
  }
  const text = value.toFixed(digits);
  return signed && value > 0 ? `+${text}` : text;
}
