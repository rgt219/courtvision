import { Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TeamRanking } from '../../core/api/models';
import { formatStat } from '../../core/leaders/leaders';
import { DEFAULT_SEASON, seasonQuery } from '../../core/season';
import { SortDirection, sortRows } from '../../core/sort-rows';
import { RankingKey, rankTeams } from '../../core/teams/rankings';
import { readableTextOn, teamColors } from '../../core/teams/team-colors';

interface Column {
  key: RankingKey | 'wins';
  label: string;
  title: string;
  lowerIsBetter?: boolean;
  signed?: boolean;
}

const COLUMNS: Column[] = [
  { key: 'wins', label: 'W-L', title: 'Record' },
  { key: 'netRating', label: 'NET', title: 'Net rating', signed: true },
  { key: 'offRating', label: 'ORTG', title: 'Offensive rating' },
  { key: 'defRating', label: 'DRTG', title: 'Defensive rating', lowerIsBetter: true },
  { key: 'pace', label: 'PACE', title: 'Possessions per 48 minutes' },
  { key: 'pointsPerGame', label: 'PTS', title: 'Points per game' },
  {
    key: 'oppPointsPerGame',
    label: 'OPP',
    title: "Opponents' points",
    lowerIsBetter: true,
  },
  { key: 'fg3Pct', label: '3P%', title: '3-point percentage' },
  { key: 'assistsPerGame', label: 'AST', title: 'Assists per game' },
  { key: 'reboundsPerGame', label: 'REB', title: 'Rebounds per game' },
  {
    key: 'turnoversPerGame',
    label: 'TOV',
    title: 'Turnovers per game',
    lowerIsBetter: true,
  },
];

@Component({
  selector: 'cv-team-stats-table',
  imports: [RouterLink],
  templateUrl: './team-stats-table.html',
  styleUrl: './team-stats-table.css',
})
export class TeamStatsTable {
  readonly teams = input.required<readonly TeamRanking[]>();
  readonly season = input(DEFAULT_SEASON);

  protected readonly columns = COLUMNS;
  protected readonly sortKey = signal<Column['key']>('netRating');
  protected readonly direction = signal<SortDirection>('desc');
  protected readonly seasonQuery = computed(() => seasonQuery(this.season()));
  protected readonly sortedTitle = computed(
    () => COLUMNS.find((c) => c.key === this.sortKey())!.title,
  );

  protected readonly rows = computed(() =>
    sortRows(this.teams(), this.sortKey(), this.direction()),
  );
  private readonly lit = computed(() => {
    const lit = new Map<string, Set<number>>();
    for (const column of COLUMNS) {
      if (column.key === 'wins' || column.key === 'pace') {
        continue;
      }
      const ranking = rankTeams(this.teams(), {
        ...column,
        key: column.key,
        unit: '',
        blurb: '',
      });
      lit.set(column.key, new Set(ranking.rows.filter((r) => r.rank <= 3).map((r) => r.teamId)));
    }
    return lit;
  });

  protected sortBy(column: Column): void {
    if (column.key === this.sortKey()) {
      this.direction.set(this.direction() === 'desc' ? 'asc' : 'desc');
    } else {
      this.sortKey.set(column.key);
      this.direction.set(column.lowerIsBetter ? 'asc' : 'desc');
    }
  }

  protected isLit(column: Column, teamId: number): boolean {
    return this.lit().get(column.key)?.has(teamId) ?? false;
  }

  protected cell(team: TeamRanking, column: Column): string {
    if (column.key === 'wins') {
      return `${team.wins}-${team.losses}`;
    }
    return formatStat(team[column.key], 1, !!column.signed);
  }

  protected badge(team: string): Record<string, string> {
    const color = teamColors(team).primary;
    return { background: color, color: readableTextOn(color) };
  }
}
