import { Component, computed, inject, signal } from '@angular/core';
import { TeamsApi } from '../../core/api/teams-api';
import {
  CONFERENCE_FILTERS,
  ConferenceFilter,
  filterByConference,
} from '../../core/teams/conference';
import { SegmentedControl } from '../../shared/ui/segmented-control';
import { TeamCard } from './team-card';
@Component({
  selector: 'cv-teams-page',
  imports: [TeamCard, SegmentedControl],
  templateUrl: './teams-page.html',
})
export class TeamsPage {
  private readonly api = inject(TeamsApi);
  protected readonly teams = this.api.list();
  protected readonly filters = CONFERENCE_FILTERS;
  protected readonly conference = signal<ConferenceFilter>('All');
  protected readonly visibleTeams = computed(() =>
    this.teams.hasValue() ? filterByConference(this.teams.value(), this.conference()) : [],
  );
  /** Twelve placeholder cards while the first request is in flight. */
  protected readonly skeletons = Array.from({ length: 12 }, (_, i) => i);
}
