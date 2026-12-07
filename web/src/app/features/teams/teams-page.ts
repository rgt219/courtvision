import { Component, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { TeamsApi } from '../../core/api/teams-api';
import { Favorites } from '../../core/favorites/favorites';
import {
  CONFERENCE_FILTERS,
  ConferenceFilter,
  filterByConference,
} from '../../core/teams/conference';
import { SeasonBadge } from '../../shared/ui/season-badge/season-badge';
import { SegmentedControl } from '../../shared/ui/segmented-control';
import { TeamCard } from './team-card';
@Component({
  selector: 'cv-teams-page',
  imports: [TeamCard, SegmentedControl, SeasonBadge],
  templateUrl: './teams-page.html',
})
export class TeamsPage {
  private readonly api = inject(TeamsApi);
  private readonly router = inject(Router);
  protected readonly favorites = inject(Favorites);
  protected readonly teams = this.api.list();
  protected readonly filters = CONFERENCE_FILTERS;
  protected readonly conference = signal<ConferenceFilter>('All');
  protected readonly showDivisions = signal(true);
  /** Filtered, alphabetical, with favorites moved to the front. */
  protected readonly visibleTeams = computed(() => {
    if (!this.teams.hasValue()) {
      return [];
    }
    return filterByConference(this.teams.value(), this.conference()).sort(
      (a, b) => Number(this.favorites.has(b.id)) - Number(this.favorites.has(a.id)),
    );
  });
  protected readonly shownCount = computed(() => this.visibleTeams().length);
  /** Twelve placeholder cards while the first request is in flight. */
  protected readonly skeletons = Array.from({ length: 12 }, (_, i) => i);
  protected toggleDivisions(): void {
    this.showDivisions.update((shown) => !shown);
  }
  protected surpriseMe(): void {
    const teams = this.visibleTeams();
    if (teams.length === 0) {
      return;
    }
    const pick = teams[Math.floor(Math.random() * teams.length)];
    this.router.navigate(['/teams', pick.id]);
  }
}
