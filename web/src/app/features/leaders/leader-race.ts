import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Category, RaceRow, formatStat, leadBy, raceShares } from '../../core/leaders/leaders';
import { DEFAULT_SEASON, seasonQuery } from '../../core/season';
import { readableTextOn, teamColors } from '../../core/teams/team-colors';
import { CountUp } from '../../shared/ui/count-up';
/** One category's top five as a race: the leader up top, then a bar per player measured
against him. */
@Component({
  selector: 'cv-leader-race',
  imports: [RouterLink, CountUp],
  templateUrl: './leader-race.html',
  styleUrl: './leader-race.css',
  host: { '[style.--team]': 'leaderColor()' },
})
export class LeaderRace {
  readonly category = input.required<Category>();
  readonly season = input(DEFAULT_SEASON);
  readonly rows = input<RaceRow[] | null>(null); // null while loading
  readonly failed = input(false);
  readonly retry = output<void>();
  protected readonly shares = computed(() => raceShares(this.rows() ?? []));
  protected readonly lead = computed(() => leadBy(this.rows() ?? []));
  protected readonly leaderColor = computed(() => this.colorOf(this.rows()?.[0]?.team ?? null));
  protected readonly seasonQuery = computed(() => seasonQuery(this.season()));
  protected readonly tableQuery = computed(() => ({
    sort: this.category().column.toLowerCase(),
    ...this.seasonQuery(),
  }));

  protected colorOf(team: string | null): string {
    return teamColors(team ?? '').primary;
  }
  protected textOn(team: string | null): string {
    return readableTextOn(this.colorOf(team));
  }
  protected format(value: number | null): string {
    return formatStat(value, 1, this.category().signed);
  }
}
