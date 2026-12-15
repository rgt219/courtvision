import { afterNextRender, Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GameNight, Spotlight } from '../../core/api/models';
import { nameLines, nextIndex, positionLabel, tonightLine } from '../../core/home/home';
import { readableTextOn, teamColors } from '../../core/teams/team-colors';
import { CountUp } from '../../shared/ui/count-up';
/**
 * Three players, one at a time. A CSS animation is the timer: when the
 * progress bar finishes filling, (animationend) moves to the next slide.
 */
@Component({
  selector: 'cv-spotlight-carousel',
  imports: [RouterLink, CountUp],
  templateUrl: './spotlight-carousel.html',
  styleUrl: './spotlight-carousel.css',
  host: {
    role: 'region',
    'aria-roledescription': 'carousel',
    'aria-label': 'Spotlight',
    '[class.is-stopped]': 'stopped()',
    '[style.--c1]': 'colors().primary',
    '[style.--c2]': 'colors().secondary',
    '[style.--ink]': 'ink()',
  },
})
export class SpotlightCarousel {
  readonly spots = input.required<Spotlight[]>();
  readonly tonight = input.required<GameNight>();
  protected readonly index = signal(0);
  /** The user pressed pause. Starts paused for people who asked for less motion. */
  protected readonly paused = signal(prefersLessMotion());
  /** Reading a slide (mouse over it, or keyboard focus in it) holds the timer too. */
  protected readonly hovering = signal(false);
  protected readonly focused = signal(false);
  protected readonly stopped = computed(() => this.paused() || this.hovering() || this.focused());
  protected readonly spot = computed(() => this.spots()[this.index()] ?? null);
  /** A one-item list: a new player means a new element, so entrance animations replay. */
  protected readonly slide = computed(() => {
    const spot = this.spot();
    return spot ? [spot] : [];
  });
  protected readonly lines = computed(() => nameLines(this.spot()?.name ?? ''));
  protected readonly position = computed(() => positionLabel(this.spot()?.position ?? null));
  protected readonly tonightText = computed(() => {
    const spot = this.spot();
    return spot ? tonightLine(spot, this.tonight()) : '';
  });
  protected readonly colors = computed(() => teamColors(this.spot()?.team ?? ''));
  protected readonly ink = computed(() => readableTextOn(this.colors().secondary));
  /** Top borders of the three number boxes. */
  protected accent(i: number): string {
    return ['var(--c2)', 'var(--color-court-400)', 'var(--color-ball-500)'][i] ?? 'var(--c2)';
  }
  protected show(i: number): void {
    this.index.set(i);
  }
  protected advance(): void {
    this.index.update((i) => nextIndex(i, this.spots().length));
  }
  protected togglePause(): void {
    this.paused.update((p) => !p);
  }
  constructor() {
    afterNextRender(() => {
      if (prefersLessMotion()) {
        this.paused.set(true);
      }
    });
  }
}
/** False on the server, where there's no window to ask. */
function prefersLessMotion(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}
