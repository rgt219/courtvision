import { Component, computed, input, signal } from '@angular/core';
import { Play } from '../../core/api/models';
import {
  TeamSide,
  labelPeriod,
  periodLabel,
  periodOptions,
  visiblePlays,
} from '../../core/games/game-detail';
import { SegmentedControl } from '../../shared/ui/segmented-control';

/**
 * Every play, in order, with the score after it: filter by period, or keep only the plays
 * that scored. The list scrolls on its own, so the page doesn't grow by 500 rows.
 */
@Component({
  selector: 'cv-play-by-play',
  imports: [SegmentedControl],
  template: `
    <div class="head">
      <h2 class="font-display">Play-by-play</h2>
      <button
        type="button"
        class="chip"
        [attr.aria-pressed]="scoringOnly()"
        (click)="scoringOnly.set(!scoringOnly())"
      >
        Scoring plays
      </button>
    </div>
    <cv-segmented-control label="Period" [options]="periods()" [(value)]="period" />
    <p class="count">{{ shown().length }} plays</p>
    <ol class="plays">
      @for (play of shown(); track play.seq; let i = $index) {
        @if (i === 0 || shown()[i - 1].period !== play.period) {
          <li class="period">{{ label(play.period) }}</li>
        }
        <li
          class="play"
          [class.scored]="play.scoringPlay"
          [style.--team]="color(play.team)"
        >
          <span class="clock">{{ play.clock }}</span>
          <span class="team">{{ play.team ?? '' }}</span>
          <span class="text">{{ play.text }}</span>
          <span class="score">
            <span [class.up]="play.scoringPlay && play.team === away().abbreviation">
              {{ play.visitorScore }}
            </span>
            –
            <span [class.up]="play.scoringPlay && play.team === home().abbreviation">
              {{ play.homeScore }}
            </span>
          </span>
        </li>
      } @empty {
        <li class="none">No plays match.</li>
      }
    </ol>
  `,
  styleUrl: './play-by-play.css',
})
export class PlayByPlay {
  readonly plays = input.required<readonly Play[]>();
  readonly home = input.required<TeamSide>();
  readonly away = input.required<TeamSide>();

  protected readonly period = signal('All');
  protected readonly scoringOnly = signal(false);

  protected readonly periods = computed(() => periodOptions(this.plays()));
  protected readonly shown = computed(() =>
    visiblePlays(
      this.plays(),
      labelPeriod(this.period(), this.plays()),
      this.scoringOnly(),
    ),
  );

  protected label(period: number): string {
    return periodLabel(period);
  }

  /** The team's color, or none for plays without a team (the start of a period). */
  protected color(team: string | null): string {
    if (team === this.home().abbreviation) {
      return this.home().color;
    }
    return team === this.away().abbreviation ? this.away().color : 'transparent';
  }
}
