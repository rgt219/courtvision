import { HttpErrorResponse } from '@angular/common/http';
import { Component, computed, effect, inject, input, numberAttribute, signal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { TeamsApi } from '../../core/api/teams-api';
import {
  formatRecord,
  lastPlayed,
  recordOf,
  streakOf,
  toTeamGames,
} from '../../core/games/team-games';
import { DEFAULT_SEASON, seasonLabel } from '../../core/season';
import { ordinal, rankOf } from '../../core/teams/ratings';
import { readableTextOn, teamColors } from '../../core/teams/team-colors';
import { StatTile } from '../../shared/ui/stat-tile';
import { MarginChart } from './margin-chart';
import { RosterGrid } from './roster-grid';
import { ScheduleList } from './schedule-list';
@Component({
  selector: 'cv-team-page',
  imports: [RouterLink, StatTile, MarginChart, ScheduleList, RosterGrid],
  templateUrl: './team-page.html',
  styleUrl: './team-page.css',
})
export class TeamPage {
  readonly id = input.required({ transform: numberAttribute });
  private readonly api = inject(TeamsApi);
  private readonly title = inject(Title);
  protected readonly season = signal(DEFAULT_SEASON);
  protected readonly seasonText = computed(() => seasonLabel(this.season()));

  protected readonly team = this.api.get(this.id);
  protected readonly roster = this.api.roster(this.id, this.season);
  protected readonly games = this.api.games(this.id, this.season);
  protected readonly ratings = this.api.ratings(this.season);
  protected readonly notFound = computed(() => {
    const error = this.team.error();
    return error instanceof HttpErrorResponse && (error.status === 404 || error.status === 400);
  });
  protected readonly colors = computed(() =>
    teamColors(this.team.hasValue() ? this.team.value().abbreviation : ''),
  );
  protected readonly monogramText = computed(() => readableTextOn(this.colors().primary));
  protected readonly teamGames = computed(() =>
    this.games.hasValue() ? toTeamGames(this.games.value(), this.id()) : [],
  );
  protected readonly regularSeason = computed(() => this.teamGames().filter((g) => !g.postseason));
  protected readonly playedGames = computed(() =>
    this.regularSeason().filter((g) => g.result !== null),
  );
  protected readonly record = computed(() => formatRecord(recordOf(this.regularSeason())));
  protected readonly homeRecord = computed(() =>
    formatRecord(recordOf(this.regularSeason().filter((g) => g.home))),
  );
  protected readonly awayRecord = computed(() =>
    formatRecord(recordOf(this.regularSeason().filter((g) => !g.home))),
  );
  protected readonly streak = computed(() => streakOf(this.regularSeason()));
  protected readonly lastTen = computed(() => lastPlayed(this.regularSeason(), 10));
  protected readonly rating = computed(() =>
    this.ratings.hasValue()
      ? (this.ratings.value().find((r) => r.teamId === this.id()) ?? null)
      : null,
  );
  /** "3rd in the NBA" plus a color: top 10 is good, bottom 10 is bad. */
  protected readonly ranks = computed(() => {
    const all = this.ratings.hasValue() ? this.ratings.value() : [];
    const describe = (key: 'offRating' | 'defRating' | 'netRating' | 'pace', colored = true) => {
      const rank = rankOf(all, this.id(), key);
      if (rank === null) {
        return { hint: null, tone: null };
      }
      const tone = !colored ? null : rank <= 10 ? 'good' : rank > all.length - 10 ? 'bad' : null;
      return { hint: `${ordinal(rank)} of ${all.length}`, tone } as const;
    };
    return {
      off: describe('offRating'),
      def: describe('defRating'),
      net: describe('netRating'),
      pace: describe('pace', false), // fast or slow isn't good or bad
    };
  });
  constructor() {
    // Keep the browser tab title in sync with the team on screen.
    effect(() => {
      if (this.team.hasValue()) {
        this.title.setTitle(`${this.team.value().fullName} · CourtVision`);
      }
    });
  }
}
