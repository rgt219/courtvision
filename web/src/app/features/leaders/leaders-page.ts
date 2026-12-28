import { Component, computed, inject, signal, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { StatsApi } from '../../core/api/stats-api';
import { CATEGORIES, Category, RaceRow, fromImpact, fromLeaders } from '../../core/leaders/leaders';
import { DEFAULT_SEASON, parseSeason, seasonQuery } from '../../core/season';
import { SeasonPicker } from '../../shared/ui/season-picker';
import { SeasonBadge } from '../../shared/ui/season-badge/season-badge';
import { LeaderRace } from './leader-race';
interface Board {
  category: Category;
  rows: () => RaceRow[] | null;
  failed: () => boolean;
  reload: () => void;
}
@Component({
  selector: 'cv-leaders-page',
  imports: [RouterLink, SeasonBadge, LeaderRace, SeasonPicker],
  templateUrl: './leaders-page.html',
  styleUrl: './leaders-page.css',
})
export class LeadersPage {
  readonly season = input(DEFAULT_SEASON, { transform: parseSeason });
  protected readonly seasonQuery = seasonQuery;
  private readonly stats = inject(StatsApi);
  /** One request per category, all at once. Each card loads (or fails) on its own. */
  protected readonly boards: Board[] = CATEGORIES.map((category) => this.board(category));
  private board(category: Category): Board {
    if (category.metric) {
      const metric = category.metric;
      const resource = this.stats.impactLeaders(signal(metric), 5, this.season);
      return {
        category,
        rows: computed(() => (resource.hasValue() ? fromImpact(resource.value(), metric) : null)),
        failed: () => !!resource.error(),
        reload: () => resource.reload(),
      };
    }
    const resource = this.stats.leaders(signal(category.stat!), 5, this.season);
    return {
      category,
      rows: computed(() => (resource.hasValue() ? fromLeaders(resource.value()) : null)),
      failed: () => !!resource.error(),
      reload: () => resource.reload(),
    };
  }
}
