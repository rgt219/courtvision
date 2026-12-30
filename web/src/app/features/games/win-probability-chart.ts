import { Component, computed, input } from '@angular/core';
import { WinPoint } from '../../core/api/models';
import {
  TeamSide,
  gameSeconds,
  periodMarks,
  probabilityArea,
  probabilityLine,
  winSummary,
} from '../../core/games/game-detail';

/** The drawing's size in SVG units; it scales to the panel's width. */
const W = 600;
const H = 200;
/** Each chart's clip paths need ids no other chart on the page uses. */
let nextId = 0;

/**
 * The home team's chance of winning, play by play: above the middle line the home team
 * is favored (in its color), below it the visitors are.
 */
@Component({
  selector: 'cv-win-probability-chart',
  template: `
    <h2 class="font-display">Win probability</h2>
    <svg
      [attr.viewBox]="'0 -10 ' + w + ' ' + (h + 34)"
      role="img"
      [attr.aria-label]="summary()"
    >
      <defs>
        <clipPath [attr.id]="id + '-top'">
          <rect [attr.width]="w" [attr.height]="h / 2" />
        </clipPath>
        <clipPath [attr.id]="id + '-bottom'">
          <rect [attr.y]="h / 2" [attr.width]="w" [attr.height]="h / 2" />
        </clipPath>
      </defs>
      @for (mark of marks(); track mark.label) {
        @if (mark.start > 0) {
          <line
            class="period"
            [attr.x1]="mark.start"
            [attr.x2]="mark.start"
            y1="0"
            [attr.y2]="h"
          />
        }
        <text class="period-label" [attr.x]="mark.middle" [attr.y]="h + 18">
          {{ mark.label }}
        </text>
      }
      <path
        class="area"
        [attr.d]="area()"
        [attr.fill]="home().color"
        [attr.clip-path]="'url(#' + id + '-top)'"
      />
      <path
        class="area"
        [attr.d]="area()"
        [attr.fill]="away().color"
        [attr.clip-path]="'url(#' + id + '-bottom)'"
      />
      <line class="middle" x1="0" [attr.x2]="w" [attr.y1]="h / 2" [attr.y2]="h / 2" />
      <path class="line" [attr.d]="line()" />
      <text class="team" x="8" y="16" [attr.fill]="home().color">
        {{ home().abbreviation }}
      </text>
      <text class="team" x="8" [attr.y]="h - 8" [attr.fill]="away().color">
        {{ away().abbreviation }}
      </text>
    </svg>
    <p class="caption">{{ summary() }}</p>
  `,
  styleUrl: './win-probability-chart.css',
})
export class WinProbabilityChart {
  readonly points = input.required<readonly WinPoint[]>();
  readonly home = input.required<TeamSide>();
  readonly away = input.required<TeamSide>();

  protected readonly w = W;
  protected readonly h = H;
  protected readonly id = `win-${nextId++}`;

  private readonly total = computed(() =>
    gameSeconds(Math.max(4, ...this.points().map((p) => p.period))),
  );
  protected readonly marks = computed(() =>
    periodMarks(Math.max(4, ...this.points().map((p) => p.period)), W),
  );
  protected readonly line = computed(() =>
    probabilityLine(this.points(), this.total(), W, H),
  );
  protected readonly area = computed(() =>
    probabilityArea(this.points(), this.total(), W, H),
  );
  protected readonly summary = computed(() =>
    winSummary(this.points(), this.home().abbreviation, this.away().abbreviation),
  );
}
