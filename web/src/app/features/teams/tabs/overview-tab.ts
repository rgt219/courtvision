import { Component, computed, inject } from '@angular/core';
import { TeamStore } from '../team-store';
import { lastPlayed } from '../../../core/games/team-games';
import { StatTile } from '../../../shared/ui/stat-tile';
import { RouterLink } from '@angular/router';
import { SectionError } from '../../../shared/ui/section-error';
import { MarginChart } from '../margin-chart';
import { scoreLine } from '../../../core/games/game-groups';
import { DatePipe } from '@angular/common';
import { SeasonArc } from '../season-arc';

@Component({
  imports: [DatePipe, RouterLink, StatTile, SeasonArc, SectionError, MarginChart],
  selector: 'cv-overview-tab',
  styleUrl: './overview-tab.css',
  templateUrl: './overview-tab.html',
})
export class OverviewTab {
  protected readonly scoreLine = scoreLine;
  protected readonly store = inject(TeamStore);

  protected readonly recent = computed(() => lastPlayed(this.store.teamGames(), 5).reverse());

  protected readonly topScorers = computed(() =>
    this.store.playerStats.hasValue() ? this.store.playerStats.value().slice(0, 3) : [],
  );
}
