import { computed, inject, Injectable, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { map } from 'rxjs';
import { DEFAULT_SEASON, parseSeason, seasonLabel } from '../../core/season';
import { TeamsApi } from '../../core/api/teams-api';
import { Title } from '@angular/platform-browser';
import { HttpErrorResponse } from '@angular/common/http';
import {
  formatRecord,
  lastPlayed,
  recordOf,
  streakOf,
  toTeamGames,
} from '../../core/games/team-games';
import { ordinal, rankOf } from '../../core/teams/ratings';
import { readableTextOn, teamColors } from '../../core/teams/team-colors';

@Injectable()
export class TeamStore {
  private readonly route = inject(ActivatedRoute);
  readonly id = toSignal(this.route.paramMap.pipe(map((p) => Number(p.get('id')))), {
    requireSync: true,
  });

  readonly api = inject(TeamsApi);
  readonly title = inject(Title);
  readonly season = toSignal(
    this.route.queryParamMap.pipe(map((params) => parseSeason(params.get('season')))),
    { requireSync: true },
  );

  readonly seasonText = computed(() => seasonLabel(this.season()));

  readonly team = this.api.get(this.id);
  readonly roster = this.api.roster(this.id, this.season);
  readonly games = this.api.games(this.id, this.season);
  readonly ratings = this.api.ratings(this.season);
  readonly playerStats = this.api.playerStats(this.id, this.season);

  readonly notFound = computed(() => {
    const error = this.team.error();
    return error instanceof HttpErrorResponse && (error.status === 404 || error.status === 400);
  });

  readonly colors = computed(() =>
    teamColors(this.team.hasValue() ? this.team.value().abbreviation : ''),
  );
  readonly monogramText = computed(() => readableTextOn(this.colors().primary));

  readonly teamGames = computed(() =>
    this.games.hasValue() ? toTeamGames(this.games.value(), this.id()) : [],
  );

  readonly regularSeason = computed(() => this.teamGames().filter((g) => !g.postseason));

  readonly playedGames = computed(() => this.regularSeason().filter((g) => g.result !== null));

  readonly record = computed(() => formatRecord(recordOf(this.regularSeason())));

  readonly homeRecord = computed(() =>
    formatRecord(recordOf(this.regularSeason().filter((g) => g.home))),
  );

  readonly awayRecord = computed(() =>
    formatRecord(recordOf(this.regularSeason().filter((g) => !g.home))),
  );

  readonly streak = computed(() => streakOf(this.regularSeason()));
  readonly lastTen = computed(() => lastPlayed(this.regularSeason(), 10));

  readonly rating = computed(() =>
    this.ratings.hasValue()
      ? (this.ratings.value().find((r) => r.teamId === this.id()) ?? null)
      : null,
  );

  readonly ranks = computed(() => {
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
      pace: describe('pace', false),
    };
  });
}
