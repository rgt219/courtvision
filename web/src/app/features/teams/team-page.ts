import { Component, effect, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { TeamsApi } from '../../core/api/teams-api';
import { StatTile } from '../../shared/ui/stat-tile';
import { MarginChart } from './margin-chart';
import { RosterGrid } from './roster-grid';
import { ScheduleList } from './schedule-list';
import { TEAM_TAB_LINKS } from './team.routes';
import { TeamStore } from './team-store';
@Component({
  providers: [TeamStore],
  selector: 'cv-team-page',
  imports: [
    RouterLink,
    StatTile,
    MarginChart,
    ScheduleList,
    RosterGrid,
    RouterLinkActive,
    RouterOutlet,
  ],
  templateUrl: './team-page.html',
  styleUrl: './team-page.css',
})
export class TeamPage {
  protected readonly store = inject(TeamStore);
  readonly id = this.store.id;
  protected readonly team = this.store.team;
  private readonly title = inject(Title);

  protected readonly tabs = TEAM_TAB_LINKS;

  constructor() {
    effect(() => {
      if (this.team.hasValue()) {
        this.title.setTitle(`${this.team.value().fullName} · CourtVision`);
      }
    });
  }
}
