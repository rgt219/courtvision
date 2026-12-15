import { DecimalPipe } from '@angular/common';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';
import { GamesApi } from '../../core/api/games-api';
import {
  GameOrder,
  addDays,
  isIsoDate,
  longDate,
  nightSummary,
  orderGames,
  weekAround,
} from '../../core/games/scoreboard';
import { SectionError } from '../../shared/ui/section-error';
import { SegmentedControl } from '../../shared/ui/segmented-control';
import { ScoreBug } from './score-bug';
import { Seo } from '../../core/seo/seo';
@Component({
  selector: 'cv-scoreboard-page',
  imports: [RouterLink, DecimalPipe, SegmentedControl, SectionError, ScoreBug],
  templateUrl: './scoreboard-page.html',
  styleUrl: './scoreboard-page.css',
})
export class ScoreboardPage {
  /** ?date=2025-12-25 in the URL. A missing or mistyped date becomes null. */
  readonly date = input(null, {
    transform: (value: string | undefined) => (isIsoDate(value) ? value : null),
  });
  private readonly api = inject(GamesApi);
  private readonly router = inject(Router);
  private readonly seo = inject(Seo);
  // ── Which day ──
  protected readonly latest = this.api.latestDay(computed(() => this.date() === null));
  protected readonly day = computed(
    () => this.date() ?? (this.latest.hasValue() ? this.latest.value().date : null),
  );
  protected readonly noGamesYet = computed(
    () => this.date() === null && this.latest.hasValue() && this.latest.value().date === null,
  );
  // ── The games ──
  protected readonly games = this.api.byDate(this.day);
  protected readonly orders: GameOrder[] = ['Tip-off', 'Closest', 'Most points'];
  protected readonly order = signal<GameOrder>('Tip-off');
  protected readonly shown = computed(() =>
    this.games.hasValue() ? orderGames(this.games.value(), this.order()) : [],
  );
  protected readonly summary = computed(() => nightSummary(this.shown()));
  // ── Display ──
  protected readonly week = computed(() => {
    const day = this.day();
    return day ? weekAround(day) : [];
  });
  protected readonly heading = computed(() => {
    const day = this.day();
    return day ? longDate(day) : '';
  });
  protected readonly addDays = addDays;
  constructor() {
    effect(() => {
      const heading = this.heading();
      this.seo.update({
        title: heading ? `${heading} · Scores · CourtVision` : 'Scores · CourtVision',
        description: `Every NBA score${heading ? ` for ${heading}` : ''}, with box scores.`,
      });
    });
  }
  /** The date picker gives "2025-12-25", or "" when cleared. */
  protected pick(value: string): void {
    if (isIsoDate(value)) {
      this.router.navigate([], { queryParams: { date: value } });
    }
  }
}
