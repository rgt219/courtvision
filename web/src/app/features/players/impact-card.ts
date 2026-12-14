import { Component, computed, input } from '@angular/core';
import { PlayerImpact } from '../../core/api/models';
import { bpmTier, perTier } from '../../core/players/tiers';
import { CountUp } from '../../shared/ui/count-up';
/** How far from 0 a BPM half-bar reaches when it's full: +8 is an MVP-level season. */
const BPM_RANGE = 8;
/** PER, BPM (with its offense/defense split) and VORP, each with a plain-English label. */
@Component({
  selector: 'cv-impact-card',
  imports: [CountUp],
  host: { class: 'block' },
  template: `
    <div class="grid gap-6 md:grid-cols-3">
      <div>
        <p class="label">PER</p>
        <p class="big font-display"><span [cvCountUp]="impact().per" [decimals]="1"></span></p>
        <p class="tier">{{ perLabel() }}</p>
        <p class="note">15.0 is league average by design.</p>
      </div>
      <div>
        <p class="label">Box Plus/Minus</p>
        <p class="big font-display">
          <span [cvCountUp]="impact().bpm" [decimals]="1" [signed]="true"></span>
        </p>
        <p class="tier">{{ bpmLabel() }}</p>
        <div class="mt-3 space-y-1.5" role="img" [attr.aria-label]="splitText()">
          @for (part of split(); track part.label) {
            <div class="flex items-center gap-2 text-xs">
              <span class="w-14 text-mist">{{ part.label }}</span>
              <span class="split" aria-hidden="true">
                <span class="half" [class.minus]="part.value < 0" [style.--size]="part.size">
                </span>
              </span>
              <span class="w-10 text-right tabular-nums">{{ signed(part.value) }}</span>
            </div>
          }
        </div>
      </div>
      <div>
        <p class="label">VORP</p>
        <p class="big font-display"><span [cvCountUp]="impact().vorp" [decimals]="1"></span></p>
        <p class="tier">≈ {{ winsAdded() }} wins over a replacement player</p>
        <p class="note">Grows with minutes played, unlike PER and BPM.</p>
      </div>
    </div>
    <p class="mt-6 text-xs text-mist">
      PER uses Hollinger's exact formula. BPM and VORP follow Basketball Reference's method with
      estimated inputs, so expect them within about a point of BBRef's numbers.
    </p>
  `,
  styles: `
    .label {
      font-size: 0.75rem;
      font-weight: 600;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: var(--color-mist);
    }
    .big {
      margin-top: 0.25rem;
      font-size: 2.75rem;
      font-weight: 700;
      line-height: 1.1;
      font-variant-numeric: tabular-nums;
    }
    .tier {
      margin-top: 0.15rem;
      font-weight: 600;
      color: var(--team, var(--color-ball-400));
    }
    .note {
      margin-top: 0.5rem;
      font-size: 0.8rem;
      color: var(--color-mist);
    }
    /* A track with 0 in the middle: positive values grow right, negative grow left. */
    .split {
      position: relative;
      flex: 1;
      height: 0.4rem;
      border-radius: 9999px;
      background: rgb(255 255 255 / 0.06);
    }
    .split::after {
      content: '';
      position: absolute;
      left: 50%;
      top: -0.15rem;
      bottom: -0.15rem;
      width: 1px;
      background: rgb(255 255 255 / 0.25);
    }
    .half {
      position: absolute;
      left: 50%;
      top: 0;
      bottom: 0;
      width: calc(var(--size) * 50%);
      border-radius: 9999px;
      background: var(--color-court-400);
      animation: grow 800ms var(--ease-out-expo) both;
      transform-origin: left;
    }
    .half.minus {
      left: auto;
      right: 50%;
      background: var(--color-ball-500);
      transform-origin: right;
    }
    @keyframes grow {
      from {
        transform: scaleX(0);
      }
    }
  `,
})
export class ImpactCard {
  readonly impact = input.required<PlayerImpact>();
  protected readonly perLabel = computed(() => perTier(this.impact().per));
  protected readonly bpmLabel = computed(() => bpmTier(this.impact().bpm));
  /** Basketball Reference's rule of thumb: VORP × 2.7 ≈ wins added over a replacement player. */
  protected readonly winsAdded = computed(() => (this.impact().vorp * 2.7).toFixed(1));
  protected readonly split = computed(() =>
    [
      { label: 'Offense', value: this.impact().obpm },
      { label: 'Defense', value: this.impact().dbpm },
    ].map((part) => ({ ...part, size: Math.min(1, Math.abs(part.value) / BPM_RANGE) })),
  );
  protected readonly splitText = computed(
    () => `Offense ${this.signed(this.impact().obpm)}, defense
${this.signed(this.impact().dbpm)}`,
  );
  protected signed(value: number): string {
    return (value > 0 ? '+' : '') + value.toFixed(1);
  }
}
