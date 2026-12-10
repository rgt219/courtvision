import { Component, computed, input } from '@angular/core';
/**
 * A labelled percentage with a bar that fills from the left, e.g. "TS% 64.1" at 64.1 / 75 full.
 * `max` sets what a full bar means, so a 12% block rate and a 64% TS can share one design.
 */
@Component({
  selector: 'cv-percent-bar',
  host: { class: 'block' },
  template: `
    <div class="flex items-baseline justify-between gap-3">
      <span class="text-sm text-mist" [attr.title]="description()">{{ label() }}</span>
      <span class="font-display font-bold tabular-nums">{{
        value() === null ? '–' : value()!.toFixed(1) + '%'
      }}</span>
    </div>
    <div class="track" aria-hidden="true">
      <div class="fill" [style.--fill]="fill()"></div>
    </div>
  `,
  styles: `
    .track {
      margin-top: 0.4rem;
      height: 0.45rem;
      border-radius: 9999px;
      background: rgb(255 255 255 / 0.06);
      overflow: hidden;
    }
    .fill {
      height: 100%;
      border-radius: inherit;
      background: linear-gradient(
        90deg,
        color-mix(in oklab, var(--team, var(--color-ball-500)) 60%, transparent),
        var(--team, var(--color-ball-500))
      );
      transform: scaleX(var(--fill));
      transform-origin: left;
      transition: transform 900ms var(--ease-out-expo);
      animation: fill-in 900ms var(--ease-out-expo) both;
    }
    @keyframes fill-in {
      from {
        transform: scaleX(0);
      }
    }
    @media (prefers-reduced-motion: reduce) {
      .fill {
        animation: none;
        transition: none;
      }
    }
  `,
})
export class PercentBar {
  readonly label = input.required<string>();
  readonly value = input.required<number | null>();
  readonly max = input(100);
  readonly description = input<string | null>(null);
  /** 0 to 1: how much of the bar to fill. Clamped, so an outlier can't overflow the track. */
  protected readonly fill = computed(() => {
    const value = this.value();
    return value === null ? 0 : Math.min(1, Math.max(0, value / this.max()));
  });
}
