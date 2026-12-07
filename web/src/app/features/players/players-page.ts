import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LeaderStat, StatsApi } from '../../core/api/stats-api';
import { readableTextOn, teamColors } from '../../core/teams/team-colors';
import { PlayerSearch } from '../../shared/search/player-search';
import { SeasonBadge } from '../../shared/ui/season-badge/season-badge';
import { SegmentedControl } from '../../shared/ui/segmented-control';
type LeaderLabel = 'Points' | 'Rebounds' | 'Assists';
const STAT_FOR: Record<LeaderLabel, LeaderStat> = {
  Points: 'PTS',
  Rebounds: 'REB',
  Assists: 'AST',
};
@Component({
  selector: 'cv-players-page',
  imports: [RouterLink, PlayerSearch, SeasonBadge, SegmentedControl],
  templateUrl: './players-page.html',
  styleUrl: './players-page.css',
})
export class PlayersPage {
  private readonly stats = inject(StatsApi);
  protected readonly labels: readonly LeaderLabel[] = ['Points', 'Rebounds', 'Assists'];
  protected readonly label = signal<LeaderLabel>('Points');
  protected readonly stat = computed(() => STAT_FOR[this.label()]);
  /** Refetches when the stat changes, because it reads the `stat` signal. */
  protected readonly leaders = this.stats.leaders(this.stat, 8);
  protected badgeStyle(team: string): Record<string, string> {
    const colors = teamColors(team);
    return { background: colors.primary, color: readableTextOn(colors.primary) };
  }
}
