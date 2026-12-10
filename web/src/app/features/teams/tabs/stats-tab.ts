import { Component, computed, inject, signal } from '@angular/core';
import { TeamPlayerStats } from '../../../core/api/models';
import { TeamStore } from '../team-store';
import { SortDirection, sortRows } from '../../../core/sort-rows';
import { RouterLink } from '@angular/router';
import { SectionError } from '../../../shared/ui/section-error';

type StatKey = keyof Omit<TeamPlayerStats, 'playerId' | 'position' | 'jerseyNumber'>;

interface Column {
  key: StatKey;
  label: string;
  title: string;
  decimals: number;
}
const COLUMNS: readonly Column[] = [
  { key: 'gamesPlayed', label: 'GP', title: 'Games played', decimals: 0 },
  { key: 'minutesPerGame', label: 'MIN', title: 'Minutes per game', decimals: 1 },
  { key: 'pointsPerGame', label: 'PTS', title: 'Points per game', decimals: 1 },
  { key: 'reboundsPerGame', label: 'REB', title: 'Rebounds per game', decimals: 1 },
  { key: 'assistsPerGame', label: 'AST', title: 'Assists per game', decimals: 1 },
  { key: 'fieldGoalPct', label: 'FG%', title: 'Field goal percentage', decimals: 1 },
  { key: 'threePointPct', label: '3P%', title: 'Three-point percentage', decimals: 1 },
  { key: 'trueShootingPct', label: 'TS%', title: 'True shooting percentage', decimals: 1 },
];

@Component({
  imports: [RouterLink, SectionError],
  selector: 'cv-stats-tab',
  styleUrl: './stats-tab.css',
  templateUrl: './stats-tab.html',
})
export class StatsTab {
  protected readonly store = inject(TeamStore);
  protected readonly columns = COLUMNS;
  protected readonly sortKey = signal<Column['key']>('pointsPerGame');
  protected readonly direction = signal<SortDirection>('desc');

  protected readonly rows = computed(() =>
    this.store.playerStats.hasValue()
      ? sortRows(this.store.playerStats.value(), this.sortKey(), this.direction())
      : [],
  );

  protected sortBy(key: StatKey): void {
    if (key === this.sortKey()) {
      this.direction.update((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      this.sortKey.set(key);
      this.direction.set(key === 'playerName' ? 'asc' : 'desc');
    }
  }

  protected ariaSort(key: StatKey): 'ascending' | 'descending' | 'none' {
    if (key !== this.sortKey()) {
      return 'none';
    }
    return this.direction() === 'asc' ? 'ascending' : 'descending';
  }
  protected format(value: number | string | null, decimals: number): string {
    return typeof value === 'number' ? value.toFixed(decimals) : '–';
  }
}
