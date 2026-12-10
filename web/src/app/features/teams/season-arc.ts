import { Component, computed, input } from '@angular/core';
import { monthStarts, runningRecord } from '../../core/games/game-groups';
import { TeamGame } from '../../core/games/team-games';
const WIDTH = 600; // SVG units; the drawing stretches to the panel's width
const HEIGHT = 160;
/**
 * The season as one line: games above or below .500 after every game.
 * Climbing = winning, falling = losing, the dashed middle line = an even record.
 */
@Component({
  selector: 'cv-season-arc',
  host: { class: 'block' },
  template: `
    <div class="relative">
      <svg
        class="w-full"
        [attr.viewBox]="'0 0 ' + width + ' ' + height"
        preserveAspectRatio="none"
        role="img"
        [attr.aria-label]="summary()"
        [style.height.px]="height"
      >
        <defs>
          <linearGradient id="arc-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-opacity="0.35" />
            <stop offset="1" stop-opacity="0" />
          </linearGradient>
        </defs>
        <line
          x1="0"
          [attr.x2]="width"
          [attr.y1]="chart().mid"
          [attr.y2]="chart().mid"
          class="even"
        />
        <path class="area" [attr.d]="chart().area" />
        <path class="line" [attr.d]="chart().line" />
      </svg>
      <!-- HTML, not SVG: text and dots inside a stretched SVG would stretch too -->
      @if (chart().end; as end) {
        <span class="end-dot" [style.left.%]="end.left" [style.top.px]="end.top"></span>
        <span class="end-label font-display" [style.top.px]="end.top">{{ end.text }}</span>
      }
      <span class="even-label" [style.top.px]="chart().mid">.500</span>
    </div>
    <div class="relative mt-2 h-4 text-xs text-mist">
      @for (month of chart().months; track month.label) {
        <span class="month" [style.left.%]="month.left">{{ month.label }}</span>
      }
    </div>
  `,
  styles: `
    .even {
      stroke: rgb(255 255 255 / 0.18);
      stroke-dasharray: 4 4;
      vector-effect: non-scaling-stroke;
    }
    stop {
      stop-color: var(--team, var(--color-ball-500));
    }
    .area {
      fill: url(#arc-fill);
    }
    .line {
      fill: none;
      stroke: var(--team, var(--color-ball-500));
      stroke-width: 2.5;
      stroke-linejoin: round;
      vector-effect: non-scaling-stroke;
      animation: draw 1400ms var(--ease-out-expo) both;
    }
    /* One dash that grows from 0 to longer than the line: it "draws itself" from left to right */
    @keyframes draw {
      from {
        stroke-dasharray: 0 10000;
      }
      to {
        stroke-dasharray: 10000 0;
      }
    }
    .end-dot {
      position: absolute;
      width: 0.6rem;
      height: 0.6rem;
      margin: -0.3rem 0 0 -0.3rem;
      border-radius: 9999px;
      background: var(--team, var(--color-ball-500));
      box-shadow: 0 0 0 4px color-mix(in oklab, var(--team, #ff7a1a) 25%, transparent);
    }
    .end-label {
      position: absolute;
      right: 0;
      transform: translateY(-140%);
      font-weight: 700;
    }
    .even-label {
      position: absolute;
      left: 0;
      transform: translateY(-120%);
      font-size: 0.65rem;
      color: var(--color-mist);
    }
    .month {
      position: absolute;
      transform: translateX(-50%);
    }
    .month:first-child {
      transform: none;
    }
    @media (prefers-reduced-motion: reduce) {
      .line {
        animation: none;
        stroke-dasharray: none;
      }
    }
  `,
})
export class SeasonArc {
  /** Played regular-season games, oldest first. */
  readonly games = input.required<TeamGame[]>();
  protected readonly width = WIDTH;
  protected readonly height = HEIGHT;
  protected readonly chart = computed(() => {
    const points = runningRecord(this.games());
    const n = points.length;
    const mid = HEIGHT / 2;
    const range = Math.max(5, ...points.map((p) => Math.abs(p.diff)));
    const x = (i: number) => (n <= 1 ? 0 : (i / (n - 1)) * WIDTH);
    const y = (diff: number) => mid - (diff / range) * (mid - 10);
    const line = points
      .map(
        (p, i) => `${i === 0 ? 'M' : 'L'}${x(i).toFixed(1)}
${y(p.diff).toFixed(1)}`,
      )
      .join(' ');
    const area = n ? `${line} L${x(n - 1).toFixed(1)} ${mid} L0 ${mid} Z` : '';
    const last = points.at(-1);
    return {
      mid,
      line,
      area,
      months: monthStarts(this.games()).map((m) => ({
        label: m.label,
        left: (x(m.index) / WIDTH) * 100,
      })),
      end: last
        ? { left: (x(n - 1) / WIDTH) * 100, top: y(last.diff), text: `${last.wins}-${last.losses}` }
        : null,
    };
  });
  protected readonly summary = computed(() => {
    const last = runningRecord(this.games()).at(-1);
    return last ? `Season arc ending at ${last.wins}-${last.losses}` : 'No games played yet';
  });
}
