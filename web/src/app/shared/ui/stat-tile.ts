import { Component, input } from '@angular/core';
import { CountUp } from './count-up';

@Component({
  selector: 'cv-stat-tile',
  imports: [CountUp],
  host: { class: 'block' },
  template: `
    <div class="tile">
      <p class="text-xs font-semibold tracking-wide text-mist uppercase">{{ label() }}</p>
      <p class="mt-2 font-display text-3xl font-bold tabular-nums">
        <span [cvCountUp]="value()" [decimals]="decimals()" [signed]="signed()"></span>
      </p>
      @if (hint()) {
        <p
          class="mt-1 text-sm"
          [class.text-court-400]="tone() === 'good'"
          [class.text-ball-400]="tone() === 'bad'"
          [class.text-mist]="tone() === null"
        >
          {{ hint() }}
        </p>
      }
    </div>
  `,
  styles: `
    .tile {
      height: 100%;
      padding: 1.1rem 1.25rem;
      border-radius: 1.25rem;
      background: linear-gradient(160deg, var(--color-ink-800), var(--color-ink-900));
      box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.06);
    }
  `,
})
export class StatTile {
  readonly label = input.required<string>();
  readonly value = input.required<number | null>();
  readonly decimals = input(1);
  readonly signed = input(false);
  readonly hint = input<string | null>(null);
  readonly tone = input<'good' | 'bad' | null>(null);
}
