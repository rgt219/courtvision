import { DatePipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GameLogLine } from '../../core/api/models';
import { minutesLabel } from '../../core/games/box-score';
import { boxLine, resultText, shootingLine } from '../../core/players/latest-game';

/** His most recent game in the season shown: the result, his full line, and links. */
@Component({
  selector: 'cv-latest-game',
  imports: [DatePipe, RouterLink],
  host: { class: 'block' },
  template: `
    <p class="text-sm text-mist">
      {{ line().gameDate | date: 'EEE, MMM d, y' }} ·
      {{ line().home ? 'vs' : 'at' }} {{ line().opponent }}
      @if (result(); as r) {
        · <span class="result" [class.win]="r.startsWith('W')">{{ r }}</span>
      }
    </p>
    <p class="mt-3 font-display text-xl font-bold">{{ box() }}</p>
    <p class="mt-1 text-sm">{{ shooting() }} · {{ minutes() }} min</p>
    @if (line().gameScore !== null) {
      <p class="mt-1 text-sm text-mist">Game Score {{ line().gameScore }}</p>
    }
    <div class="mt-4 flex flex-wrap gap-2">
      <a class="pill" [routerLink]="['/games', line().gameId]">Box score</a>
      <a class="pill" [routerLink]="['/players', playerId(), 'vs', line().opponentId]"
        >Career vs {{ line().opponent }}</a
      >
    </div>
  `,
  styles: `
    .result {
      font-weight: 700;
      color: var(--color-ball-400);
    }
    .result.win {
      color: var(--color-court-400);
    }
    .pill {
      border-radius: 9999px;
      padding: 0.3rem 0.8rem;
      font-size: 0.8rem;
      font-weight: 600;
      background: color-mix(in oklab, var(--team, var(--color-ball-500)) 16%, transparent);
      box-shadow: inset 0 0 0 1px
        color-mix(in oklab, var(--team, var(--color-ball-500)) 40%, transparent);
      transition: background-color 200ms;
    }
    .pill:hover {
      background: color-mix(in oklab, var(--team, var(--color-ball-500)) 30%, transparent);
    }
  `,
})
export class LatestGameCard {
  readonly line = input.required<GameLogLine>();
  readonly playerId = input.required<number>();
  protected readonly result = computed(() => resultText(this.line()));
  protected readonly box = computed(() => boxLine(this.line()));
  protected readonly shooting = computed(() => shootingLine(this.line()));
  protected readonly minutes = computed(() => minutesLabel(this.line().minutes));
}
