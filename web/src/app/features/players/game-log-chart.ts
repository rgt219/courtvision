import { DatePipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { GameLogLine } from '../../core/api/models';
import { BAR_WIDTH, gameLogGeometry } from './game-log-geometry';
/** Points in every game as bars, the rolling 5-game average as a line, and a star on the best
game. */
@Component({
  selector: 'cv-game-log-chart',
  imports: [DatePipe],
  host: { class: 'block' },
  template: `
    <svg
      class="w-full"
      [attr.viewBox]="'0 -6 ' + chart().width + ' ' + (height + 6)"
      preserveAspectRatio="none"
      role="img"
      [attr.aria-label]="summary()"
      [style.height.px]="height"
    >
      <line
        x1="0"
        [attr.x2]="chart().width"
        [attr.y1]="height / 2"
        [attr.y2]="height / 2"
        class="grid"
      />
      @for (bar of chart().bars; track $index; let i = $index) {
        <rect
          class="bar"
          [class.best]="i === chart().best"
          [attr.x]="bar.x"
          [attr.y]="bar.y"
          [attr.width]="barWidth"
          [attr.height]="bar.height"
          rx="2"
          [style.--i]="i"
        >
          <title>
            {{ lines()[i].gameDate | date: 'MMM d' }} {{ lines()[i].home ? 'vs' : '@' }}
            {{ lines()[i].opponent }}: {{ lines()[i].pts ?? 0 }} pts, Game Score
            {{ lines()[i].gameScore ?? '–' }}
          </title>
        </rect>
      }
      <path class="trend" [attr.d]="chart().trend" />
    </svg>
    <div class="mt-2 flex justify-between text-xs text-mist">
      <span>Game 1</span>
      <span>{{ chart().top / 2 }} pts at the middle line</span>
      <span>Game {{ lines().length }}</span>
    </div>
  `,
  styles: `
    .grid {
      stroke: rgb(255 255 255 / 0.1);
      stroke-dasharray: 3 3;
      vector-effect: non-scaling-stroke;
    }
    .bar {
      fill: color-mix(in oklab, var(--team, var(--color-ball-500)) 55%, var(--color-ink-700));
      transform-box: fill-box;
      transform-origin: bottom;
      animation: grow 600ms var(--ease-out-expo) both;
      animation-delay: calc(var(--i) * 10ms);
      transition: fill 150ms;
    }
    .bar:hover,
    .bar.best {
      fill: var(--team, var(--color-ball-500));
    }
    .trend {
      fill: none;
      stroke: var(--color-chalk);
      stroke-width: 2;
      stroke-linejoin: round;
      vector-effect: non-scaling-stroke;
      opacity: 0.85;
    }
    @keyframes grow {
      from {
        transform: scaleY(0);
      }
    }
  `,
})
export class GameLogChart {
  /** Oldest game first, as the API sends them. */
  readonly lines = input.required<GameLogLine[]>();
  protected readonly height = 140;
  protected readonly barWidth = BAR_WIDTH;
  protected readonly chart = computed(() => gameLogGeometry(this.lines(), this.height));
  protected readonly summary = computed(() => {
    const points = this.lines().map((line) => line.pts ?? 0);
    const average = points.reduce((sum, p) => sum + p, 0) / Math.max(1, points.length);
    return `Points in ${points.length} games, averaging ${average.toFixed(1)}, high of
${Math.max(0, ...points)}`;
  });
}
