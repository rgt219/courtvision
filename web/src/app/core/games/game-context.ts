import { BoxScoreLine, GameFlow, TeamGameStats } from '../api/models';
import { Totals } from './box-score';

export interface TopPerformer {
  label: string;
  playerId: number;
  playerName: string;
  team: string;
  value: number;
}

const TOP_STATS: { label: string; key: 'pts' | 'reb' | 'ast' | 'fg3m' }[] = [
  { label: 'Points', key: 'pts' },
  { label: 'Rebounds', key: 'reb' },
  { label: 'Assists', key: 'ast' },
  { label: 'Threes', key: 'fg3m' },
];

export function topPerformers(lines: readonly BoxScoreLine[]): TopPerformer[] {
  return TOP_STATS.flatMap(({ label, key }) => {
    const best = lines.reduce<BoxScoreLine | null>(
      (top, line) => ((line[key] ?? 0) > (top?.[key] ?? 0) ? line : top),
      null,
    );
    if (!best) {
      return [];
    }
    return [
      {
        label,
        playerId: best.playerId,
        playerName: best.playerName,
        team: best.team,
        value: best[key] ?? 0,
      },
    ];
  });
}

export interface ComparisonRow {
  label: string;
  away: number;
  home: number;
  awayText: string;
  homeText: string;
  awayShare: number;
  better: 'away' | 'home' | null;
}

function row(label: string, away: number, home: number, lowerIsBetter = false, pct = false) {
  const text = (n: number) => (pct ? `${n.toFixed(1)}%` : String(n));
  const total = away + home;
  const better =
    away === home ? null : away > home !== lowerIsBetter ? ('away' as const) : ('home' as const);
  return {
    label,
    away,
    home,
    awayText: text(away),
    homeText: text(home),
    awayShare: total === 0 ? 0.5 : away / total,
    better,
  };
}

function pctOf(made: number, attempts: number): number {
  return attempts === 0 ? 0 : Math.round((made / attempts) * 1000) / 10;
}

export function comparisonRows(
  away: Totals,
  home: Totals,
  stats: { away: TeamGameStats | null; home: TeamGameStats | null },
  flow: GameFlow | null,
): ComparisonRow[] {
  const rows: ComparisonRow[] = [
    row('Field goal %', pctOf(away.fgm, away.fga), pctOf(home.fgm, home.fga), false, true),
    row('3-point %', pctOf(away.fg3m, away.fg3a), pctOf(home.fg3m, home.fg3a), false, true),
    row('Free throw %', pctOf(away.ftm, away.fta), pctOf(home.ftm, home.fta), false, true),
    row('Rebounds', away.reb, home.reb),
    row('Offensive rebounds', away.oreb, home.oreb),
    row('Assists', away.ast, home.ast),
    row('Steals', away.stl, home.stl),
    row('Blocks', away.blk, home.blk),
    row('Turnovers', away.turnover, home.turnover, true),
  ];
  const a = stats.away;
  const h = stats.home;
  const breakdown: [string, keyof TeamGameStats][] = [
    ['Points in the paint', 'pointsPaint'],
    ['Fast break points', 'pointsFastBreak'],
    ['Points off turnovers', 'pointsOffTurnovers'],
    ['Second chance points', 'pointsSecondChance'],
  ];
  for (const [label, key] of breakdown) {
    const awayValue = a?.[key];
    const homeValue = h?.[key];
    if (typeof awayValue === 'number' && typeof homeValue === 'number') {
      rows.push(row(label, awayValue, homeValue));
    }
  }
  if (flow && flow.homeBiggestLead + flow.visitorBiggestLead > 0) {
    rows.push(row('Biggest lead', flow.visitorBiggestLead, flow.homeBiggestLead));
    rows.push(row('Longest run', flow.visitorLongestRun, flow.homeLongestRun));
  }
  return rows;
}
