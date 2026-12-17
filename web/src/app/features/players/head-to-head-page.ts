import { DatePipe } from '@angular/common';
import { Component, computed, effect, inject, input, numberAttribute } from '@angular/core';
import { RouterLink } from '@angular/router';
import { isNotFound } from '../../core/api/errors';
import { PlayersApi } from '../../core/api/players-api';
import { TeamsApi } from '../../core/api/teams-api';
import { minutesLabel } from '../../core/games/box-score';
import { bestGameIndex, recordText, resultText } from '../../core/players/head-to-head';
import { seasonLabel } from '../../core/season';
import { Seo } from '../../core/seo/seo';
import { teamColors } from '../../core/teams/team-colors';
import { PercentBar } from '../../shared/ui/percent-bar';
import { StatTile } from '../../shared/ui/stat-tile';
import { OpponentPicker } from './opponent-picker';
/** "Jokic vs Lakers": a player's regular-season career against one team. */
@Component({
  selector: 'cv-head-to-head-page',
  imports: [DatePipe, RouterLink, StatTile, PercentBar, OpponentPicker],
  templateUrl: './head-to-head-page.html',
  styleUrl: './head-to-head-page.css',
})
export class HeadToHeadPage {
  readonly id = input.required({ transform: numberAttribute });
  readonly teamId = input.required({ transform: numberAttribute });
  private readonly players = inject(PlayersApi);
  private readonly seo = inject(Seo);
  protected readonly player = this.players.get(this.id);
  protected readonly team = inject(TeamsApi).get(this.teamId);
  protected readonly h2h = this.players.vsTeam(this.id, this.teamId);
  protected readonly notFound = computed(
    () =>
      isNotFound(this.player.error()) ||
      isNotFound(this.team.error()) ||
      isNotFound(this.h2h.error()),
  );
  protected readonly failed = computed(
    () => !!(this.player.error() || this.team.error() || this.h2h.error()),
  );
  /** All three answers are in. */
  protected readonly ready = computed(
    () => this.player.hasValue() && this.team.hasValue() && this.h2h.hasValue(),
  );
  protected readonly fullName = computed(() => {
    const p = this.player.hasValue() ? this.player.value() : null;
    return p ? `${p.firstName} ${p.lastName}` : '';
  });
  protected readonly opponent = computed(() => (this.team.hasValue() ? this.team.value() : null));
  protected readonly career = computed(() =>
    this.h2h.hasValue() ? this.h2h.value().career : null,
  );
  /** His team's colours, like the player page; the opponent's when he has no team. */
  protected readonly colors = computed(() => {
    const own = this.player.hasValue() ? this.player.value().team?.abbreviation : undefined;
    return teamColors(own ?? this.opponent()?.abbreviation ?? '');
  });
  protected readonly record = computed(() => {
    const c = this.career();
    return c ? `${recordText(c)} in his games` : null;
  });
  protected readonly minutesHint = computed(() => {
    const minutes = this.career()?.minutesPerGame;
    return minutes == null ? null : `${minutes.toFixed(1)} min per game`;
  });
  protected readonly shooting = computed(() => {
    const c = this.career();
    return [
      { label: 'FG%', value: c?.fieldGoalPct ?? null, max: 65 },
      { label: '3P%', value: c?.threePointPct ?? null, max: 50 },
      { label: 'FT%', value: c?.freeThrowPct ?? null, max: 100 },
      { label: 'TS%', value: c?.trueShootingPct ?? null, max: 75 },
    ];
  });
  protected readonly seasons = computed(() =>
    this.h2h.hasValue() ? this.h2h.value().seasons : [],
  );
  protected readonly games = computed(() => (this.h2h.hasValue() ? this.h2h.value().games : []));
  protected readonly best = computed(() => bestGameIndex(this.games()));
  protected readonly seasonLabel = seasonLabel;
  protected readonly recordText = recordText;
  protected readonly resultText = resultText;
  protected readonly minutesLabel = minutesLabel;
  constructor() {
    effect(() => {
      const name = this.fullName();
      const team = this.opponent();
      if (!name || !team) {
        return;
      }
      this.seo.update({
        title: `${name} vs ${team.fullName} · CourtVision`,
        description:
          `${name} against the ${team.fullName}: regular-season averages, shooting, ` +
          'season by season and every game.',
      });
    });
  }
  protected reload(): void {
    this.player.reload();
    this.team.reload();
    this.h2h.reload();
  }
}
