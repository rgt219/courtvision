import { Component, computed, input, output, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { formatStat } from '../../core/leaders/leaders';
import { DEFAULT_SEASON, seasonQuery } from '../../core/season';
import { Ranking, RankingCategory, spread, versusAverage } from '../../core/teams/rankings';
import { readableTextOn, teamColors } from '../../core/teams/team-colors';

@Component({
  selector: 'cv-ranking-board',
  imports: [RouterLink],
  templateUrl: './ranking-board.html',
  styleUrl: './ranking-board.css',
  host: { '[style.--team]': 'leaderColor()' },
})
export class RankingBoard {
  readonly category = input.required<RankingCategory>();
  readonly season = input(DEFAULT_SEASON);
  readonly ranking = input<Ranking | null>(null);
  readonly failed = input(false);
  readonly retry = output<void>();

  protected readonly expanded = signal(false);
  protected readonly podium = computed(() => this.ranking()?.rows.slice(1, 3) ?? []);
  protected readonly rest = computed(() => this.ranking()?.rows.slice(3) ?? []);
  protected readonly spread = computed(() => spread(this.ranking() ?? { rows: [], average: null }));
  protected readonly leaderColor = computed(() =>
    this.colorOf(this.ranking()?.rows[0]?.team ?? ''),
  );
  protected readonly seasonQuery = computed(() => seasonQuery(this.season()));
  protected readonly stripLabel = computed(() => {
    const rows = this.ranking()?.rows ?? [];
    if (!rows.length) {
      return '';
    }
    const best = rows[0];
    const worst = rows[rows.length - 1];
    return (
      `All ${rows.length} teams, from ${worst.team} at ${this.format(worst.value)} ` +
      `to ${best.team} at ${this.format(best.value)}; ` +
      `league average ${this.format(this.ranking()!.average)}`
    );
  });

  protected colorOf(team: string): string {
    return teamColors(team).primary;
  }

  protected textOn(team: string): string {
    return readableTextOn(this.colorOf(team));
  }

  protected format(value: number | null): string {
    return formatStat(value, 1, !!this.category().signed);
  }

  protected vsAverage(value: number): string {
    return versusAverage(value, this.ranking()?.average ?? null);
  }
}
