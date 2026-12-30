import { Component, computed, input, signal } from '@angular/core';
import { Shot } from '../../core/api/models';
import {
  COURT,
  TeamSide,
  courtPoint,
  labelPeriod,
  periodOptions,
  shootingLine,
} from '../../core/games/game-detail';
import { SegmentedControl } from '../../shared/ui/segmented-control';

/**
 * Every shot on a half court, in feet (the court is 50 by 47, the baseline at the top):
 * a filled dot for a make, a cross for a miss, in the shooting team's color.
 */
@Component({
  selector: 'cv-shot-chart',
  imports: [SegmentedControl],
  template: `
    <h2 class="font-display">Shot chart</h2>
    <div class="filters">
      <cv-segmented-control label="Team" [options]="teams()" [(value)]="team" />
      <cv-segmented-control label="Period" [options]="periods()" [(value)]="period" />
    </div>
    <svg
      [attr.viewBox]="'0 0 ' + court.width + ' ' + court.length"
      role="img"
      [attr.aria-label]="label()"
    >
      <!-- The floor: lines in feet, the basket 5.25 ft in from the baseline -->
      <g class="court">
        <rect [attr.width]="court.width" [attr.height]="court.length" />
        <rect x="17" y="0" width="16" height="19" />
        <path d="M19 19 A6 6 0 0 0 31 19" />
        <path d="M21 5.25 A4 4 0 0 0 29 5.25" />
        <path d="M3 0 L3 14.2 A23.75 23.75 0 0 0 47 14.2 L47 0" />
        <path d="M19 47 A6 6 0 0 1 31 47" />
        <line x1="22" x2="28" y1="4" y2="4" />
        <circle class="rim" cx="25" cy="5.25" r="0.75" />
      </g>
      @for (spot of spots(); track $index) {
        @if (spot.made) {
          <circle
            class="make"
            [attr.cx]="spot.x"
            [attr.cy]="spot.y"
            r="0.65"
            [attr.fill]="spot.color"
          >
            <title>{{ spot.title }}</title>
          </circle>
        } @else {
          <path
            class="miss"
            [attr.stroke]="spot.color"
            [attr.d]="'M' + (spot.x - 0.5) + ' ' + (spot.y - 0.5) + ' l1 1 m0 -1 l-1 1'"
          >
            <title>{{ spot.title }}</title>
          </path>
        }
      }
    </svg>
    <ul class="totals">
      @for (total of totals(); track total.abbreviation) {
        <li [style.--team]="total.color">
          <b>{{ total.abbreviation }}</b> {{ total.line }}
        </li>
      }
    </ul>
    <p class="legend">
      <span class="key make-key"></span> made <span class="key miss-key">×</span> missed
    </p>
  `,
  styleUrl: './shot-chart.css',
})
export class ShotChart {
  readonly shots = input.required<readonly Shot[]>();
  readonly home = input.required<TeamSide>();
  readonly away = input.required<TeamSide>();

  protected readonly court = COURT;
  protected readonly team = signal('Both');
  protected readonly period = signal('All');

  protected readonly teams = computed(() => [
    this.away().abbreviation,
    this.home().abbreviation,
    'Both',
  ]);
  protected readonly periods = computed(() => periodOptions(this.shots()));

  /** The shots that pass both filters. */
  private readonly chosen = computed(() => {
    const period = labelPeriod(this.period(), this.shots());
    return this.shots().filter(
      (s) =>
        (this.team() === 'Both' || s.team === this.team()) &&
        (period === null || s.period === period),
    );
  });

  protected readonly spots = computed(() =>
    this.chosen().flatMap((shot) => {
      const point = courtPoint(shot);
      if (!point) {
        return [];
      }
      const side = shot.team === this.home().abbreviation ? this.home() : this.away();
      const result = shot.made ? 'made' : 'missed';
      const title = `${shot.player ?? 'Unknown'}, ${shot.distanceFt ?? '?'} ft, ${result}`;
      return [{ ...point, made: shot.made, color: side.color, title }];
    }),
  );

  protected readonly totals = computed(() =>
    [this.away(), this.home()]
      .filter((side) => this.team() === 'Both' || this.team() === side.abbreviation)
      .map((side) => ({
        ...side,
        line: shootingLine(this.chosen().filter((s) => s.team === side.abbreviation)),
      })),
  );

  protected readonly label = computed(
    () =>
      `Shot chart: ${this.totals()
        .map((t) => `${t.abbreviation} ${t.line}`)
        .join('; ')}`,
  );
}
