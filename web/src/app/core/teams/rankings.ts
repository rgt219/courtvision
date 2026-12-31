import { TeamRanking } from '../api/models';

export type RankingKey =
  | 'netRating'
  | 'offRating'
  | 'defRating'
  | 'pace'
  | 'pointsPerGame'
  | 'oppPointsPerGame'
  | 'fg3Pct'
  | 'assistsPerGame'
  | 'reboundsPerGame'
  | 'turnoversPerGame';

export interface RankingCategory {
  key: RankingKey;
  label: string;
  unit: string;
  blurb: string;
  lowerIsBetter?: boolean;
  signed?: boolean;
}

/** The nine boards, in page order: the ratings, then scoring, then the rest. */
export const RANKING_CATEGORIES: RankingCategory[] = [
  {
    key: 'netRating',
    label: 'Net rating',
    unit: 'NET',
    blurb: 'Points scored minus allowed, per 100 possessions',
    signed: true,
  },
  {
    key: 'offRating',
    label: 'Offense',
    unit: 'ORTG',
    blurb: 'Points scored per 100 possessions',
  },
  {
    key: 'defRating',
    label: 'Defense',
    unit: 'DRTG',
    blurb: 'Points allowed per 100 possessions; lower is better',
    lowerIsBetter: true,
  },
  {
    key: 'pointsPerGame',
    label: 'Points',
    unit: 'PPG',
    blurb: 'Points per game',
  },
  {
    key: 'oppPointsPerGame',
    label: 'Points allowed',
    unit: 'OPP',
    blurb: "Opponents' points per game; lower is better",
    lowerIsBetter: true,
  },
  {
    key: 'fg3Pct',
    label: '3-point %',
    unit: '3P%',
    blurb: 'Share of threes made',
  },
  {
    key: 'assistsPerGame',
    label: 'Assists',
    unit: 'APG',
    blurb: 'Assists per game',
  },
  {
    key: 'reboundsPerGame',
    label: 'Rebounds',
    unit: 'RPG',
    blurb: 'Rebounds per game',
  },
  {
    key: 'turnoversPerGame',
    label: 'Turnovers',
    unit: 'TOV',
    blurb: 'Turnovers per game; lower is better',
    lowerIsBetter: true,
  },
];

export interface RankedTeam {
  rank: number;
  teamId: number;
  team: string;
  name: string;
  value: number;
}

export interface Ranking {
  rows: RankedTeam[];
  average: number | null;
}

export function rankTeams(teams: readonly TeamRanking[], category: RankingCategory): Ranking {
  const sign = category.lowerIsBetter ? 1 : -1;
  const rows = teams
    .filter((t) => t[category.key] !== null)
    .map((t) => ({
      teamId: t.teamId,
      team: t.team,
      name: t.name,
      value: t[category.key]!,
    }))
    .sort((a, b) => sign * (a.value - b.value) || a.team.localeCompare(b.team));

  let rank = 0;
  const ranked = rows.map((row, i) => {
    if (i === 0 || row.value !== rows[i - 1].value) {
      rank = i + 1;
    }
    return { rank, ...row };
  });

  const sum = rows.reduce((total, row) => total + row.value, 0);
  const average = rows.length ? Math.round((sum / rows.length) * 10) / 10 : null;
  return { rows: ranked, average };
}

export interface Spread {
  positions: number[];
  average: number;
}

export function spread(ranking: Ranking): Spread {
  const rows = ranking.rows;
  if (!rows.length) {
    return { positions: [], average: 0.5 };
  }
  const best = rows[0].value;
  const worst = rows[rows.length - 1].value;
  const place = (value: number) =>
    best === worst ? 0.5 : Math.abs(value - worst) / Math.abs(best - worst);
  return {
    positions: rows.map((row) => place(row.value)),
    average: place(ranking.average ?? best),
  };
}

export function versusAverage(value: number, average: number | null): string {
  if (average === null) {
    return '';
  }
  const gap = Math.round((value - average) * 10) / 10;
  if (gap === 0) {
    return 'league average';
  }
  return `${gap > 0 ? '+' : '−'}${Math.abs(gap).toFixed(1)} vs avg`;
}
