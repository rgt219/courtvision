import { Component, computed, effect, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { TEAM_TAB_LINKS } from './team.routes';
import { TeamStore } from './team-store';
import { Seo } from '../../core/seo/seo';
import { SeasonPicker } from '../../shared/ui/season-picker';
import { teamCompareQuery } from '../../core/compare/team-stats';
import { DEFAULT_SEASON } from '../../core/season';
@Component({
  providers: [TeamStore],
  selector: 'cv-team-page',
  imports: [RouterLink, RouterLinkActive, RouterOutlet, SeasonPicker],
  templateUrl: './team-page.html',
  styleUrl: './team-page.css',
})
export class TeamPage {
  protected readonly store = inject(TeamStore);
  readonly id = this.store.id;
  protected readonly team = this.store.team;
  private readonly seo = inject(Seo);

  protected readonly tabs = TEAM_TAB_LINKS;
  /** The compare page in team view, this team and season on the left */
  protected readonly compareLink = computed(() =>
    teamCompareQuery(
      this.store.id(),
      this.store.season() === DEFAULT_SEASON ? null : this.store.season(),
    ),
  );

  constructor() {
    effect(() => {
      if (this.team.hasValue()) {
        const name = this.team.value().fullName;
        this.seo.update({
          title: `${name} · CourtVision`,
          description: `The ${name}: roster, schedule, results and team ratings this season.`,
        });
        this.seo.jsonLd({
          '@context': 'https://schema.org',
          '@type': 'SportsTeam',
          name,
          sport: 'Basketball',
        });
      }
    });
  }
}
