import { Component, computed, inject, input } from '@angular/core';
import { TeamsApi } from '../../core/api/teams-api';
import { DEFAULT_SEASON, parseSeason } from '../../core/season';
import { RANKING_CATEGORIES, rankTeams } from '../../core/teams/rankings';
import { SeasonPicker } from '../../shared/ui/season-picker';
import { SeasonBadge } from '../../shared/ui/season-badge/season-badge';
import { SectionError } from '../../shared/ui/section-error';
import { RankingBoard } from './ranking-board';
import { TeamStatsTable } from './team-stats-table';

/**
 * The league ranked nine ways, then every team's numbers in one table. One request
 * (/teams/rankings) feeds it all; each board ranks the same 30 teams by its own number.
 */
@Component({
  selector: 'cv-rankings-page',
  imports: [SeasonBadge, SeasonPicker, SectionError, RankingBoard, TeamStatsTable],
  templateUrl: './rankings-page.html',
  styleUrl: './rankings-page.css',
})
export class RankingsPage {
  readonly season = input(DEFAULT_SEASON, { transform: parseSeason });
  private readonly api = inject(TeamsApi);

  protected readonly teams = this.api.rankings(this.season);
  protected readonly categories = RANKING_CATEGORIES;
  /** One ranking per board, in the same order as the categories; null while loading */
  protected readonly rankings = computed(() => {
    const teams = this.teams.hasValue() ? this.teams.value() : null;
    return teams
      ? RANKING_CATEGORIES.map((category) => rankTeams(teams, category))
      : null;
  });
}
