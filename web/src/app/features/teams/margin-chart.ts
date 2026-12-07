import { DatePipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { TeamGame } from '../../core/games/team-games';
import { BAR_GAP, BAR_WIDTH, marginBars } from './margin-bars';

@Component({
  selector: 'cv-margin-chart',
  imports: [DatePipe],
  host: { class: 'block' },
  template: `
    <svg
      class="w-full"
      [attr.viewBox]="'0 0 ' + width() + ' ' + height"
      preserveAspectRatio="none"
      role="img"
      [attr.aria-label]="summary()"
      [style.height.px]="height"
    >
      <line x1="0" [attr.x2]="width()" [attr.y1]="height / 2" [attr.y2]="height / 2" class="axis" />
      @for (bar of bars(); track $index; let i = $index) {
        <rect
          class="bar"
          [class.won]="bar.won"
          [attr.x]="bar.x"
          [attr.y]="bar.y"
          [attr.width]="barWidth"
          [attr.height]="bar.height"
          rx="2"
          [style.--i]="i"
        >
          <title>
            {{ games()[i].date | date: 'MMM d' }} {{ games()[i].home ? 'vs' : '@' }}
            {{ games()[i].opponent.abbreviation }}: {{ games()[i].result }}
            {{ games()[i].teamScore }}-{{ games()[i].opponentScore }}
          </title>
        </rect>
      }
    </svg>
  `,
  styles: `
    .axis {
      stroke: rgb(255 255 255 / 0.12);
      stroke-width: 1;
      vector-effect: non-scaling-stroke;
    }
    .bar {
      fill: var(--color-ball-600);
      opacity: 0.85;
      transform-box: fill-box;
      transform-origin: top;
      animation: grow 600ms var(--ease-out-expo) both;
      animation-delay: calc(var(--i) * 12ms);
      transition: opacity 150ms;
    }
    .bar.won {
      fill: var(--color-court-400);
      transform-origin: bottom;
    }
    .bar:hover {
      opacity: 1;
    }
    @keyframes grow {
      from {
        transform: scaleY(0);
      }
    }
  `,
})
export class MarginChart {
  /** Played games only, oldest first. */
  readonly games = input.required<TeamGame[]>();
  protected readonly height = 120;
  protected readonly barWidth = BAR_WIDTH;
  protected readonly bars = computed(() =>
    marginBars(
      this.games().map((g) => g.margin ?? 0),
      this.height,
    ),
  );
  protected readonly width = computed(() =>
    Math.max(1, this.games().length * (BAR_WIDTH + BAR_GAP) - BAR_GAP),
  );
  protected readonly summary = computed(() => {
    const wins = this.games().filter((g) => g.result === 'W').length;
    return `Point margin for ${this.games().length} games: ${wins} wins, ${
      this.games().length - wins
    } losses`;
  });
}
