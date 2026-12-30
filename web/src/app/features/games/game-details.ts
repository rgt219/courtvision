import { Component, computed, inject, input } from '@angular/core';
import { GamesApi } from '../../core/api/games-api';
import { Game } from '../../core/api/models';
import { gameSides } from '../../core/games/game-detail';
import { SectionError } from '../../shared/ui/section-error';
import { PlayByPlay } from './play-by-play';
import { ShotChart } from './shot-chart';
import { WinProbabilityChart } from './win-probability-chart';

/**
 * How the game went: win probability, the shot chart and the play-by-play. The box score
 * page creates it inside @defer, so these three requests happen in the browser only.
 */
@Component({
  selector: 'cv-game-details',
  imports: [SectionError, PlayByPlay, ShotChart, WinProbabilityChart],
  template: `
    @if (plays.hasValue()) {
      @if (plays.value().length > 0) {
        @if (win.hasValue() && win.value().length > 0) {
          <cv-win-probability-chart
            class="panel"
            [points]="win.value()"
            [home]="sides().home"
            [away]="sides().away"
          />
        }
        <div class="pair">
          @if (shots.hasValue() && shots.value().length > 0) {
            <cv-shot-chart
              class="panel"
              [shots]="shots.value()"
              [home]="sides().home"
              [away]="sides().away"
            />
          }
          <cv-play-by-play
            class="panel"
            [plays]="plays.value()"
            [home]="sides().home"
            [away]="sides().away"
          />
        </div>
      } @else {
        <p class="none panel">
          No play-by-play for this game. It starts with the 2025-26 season, and arrives
          the morning after each game.
        </p>
      }
    } @else if (plays.error()) {
      <cv-section-error
        message="Couldn't load the play-by-play"
        (retry)="plays.reload()"
      />
    } @else {
      <div class="skeleton" style="height: 18rem"></div>
    }
  `,
  styles: `
    :host {
      display: grid;
      gap: 1.25rem;
    }
    .pair {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(min(100%, 24rem), 1fr));
      align-items: start;
      gap: 1.25rem;
    }
    .none {
      color: var(--color-mist);
      text-align: center;
    }
  `,
})
export class GameDetails {
  readonly game = input.required<Game>();
  private readonly api = inject(GamesApi);

  private readonly id = computed(() => this.game().id);
  protected readonly plays = this.api.plays(this.id);
  protected readonly shots = this.api.shots(this.id);
  protected readonly win = this.api.winProbability(this.id);

  protected readonly sides = computed(() =>
    gameSides(this.game().homeTeam.abbreviation, this.game().visitorTeam.abbreviation),
  );
}
