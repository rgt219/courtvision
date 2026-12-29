import { Component, computed, input, model } from '@angular/core';
/**
 * A pill-shaped switch (like iOS's) with a highlight that slides to the chosen option.
 * Two-way bindable: <cv-segmented-control [options]="..." [(value)]="mySignal" />
 */
@Component({
  selector: 'cv-segmented-control',
  template: `
    <div
      class="track"
      role="radiogroup"
      [attr.aria-label]="label()"
      [style.--count]="options().length"
    >
      <span class="thumb" aria-hidden="true" [style.--index]="selectedIndex()"></span>
      @for (option of options(); track option) {
        <button
          type="button"
          role="radio"
          class="option"
          [class.is-selected]="option === value()"
          [attr.aria-checked]="option === value()"
          (click)="value.set(option)"
        >
          {{ option }}
        </button>
      }
    </div>
  `,
  styles: `
    /* Too wide for the screen (six tabs on a phone)? It scrolls sideways itself */
    :host {
      display: block;
      max-width: 100%;
      overflow-x: auto;
      scrollbar-width: none;
    }
    :host::-webkit-scrollbar {
      display: none;
    }
    .track {
      position: relative;
      display: grid;
      /* As wide as its options need, never squeezed: equal columns, sized to the widest */
      width: max-content;
      grid-template-columns: repeat(var(--count), 1fr);
      padding: 4px;
      border-radius: 9999px;
      background: var(--color-ink-800);
      box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.06);
    }
    .thumb {
      position: absolute;
      top: 4px;
      bottom: 4px;
      left: 4px;
      width: calc((100% - 8px) / var(--count));
      border-radius: 9999px;
      background: linear-gradient(180deg, var(--color-ball-400), var(--color-ball-600));
      box-shadow: 0 6px 20px -6px rgb(255 122 26 / 0.7);
      transform: translateX(calc(var(--index) * 100%));
      transition: transform 450ms var(--ease-spring);
    }
    .option {
      position: relative;
      min-width: 4.5rem;
      padding: 0.45rem 1rem;
      border-radius: 9999px;
      color: var(--color-mist);
      font-size: 0.875rem;
      font-weight: 600;
      white-space: nowrap;
      cursor: pointer;
      transition: color 250ms;
    }
    .option:hover {
      color: var(--color-chalk);
    }
    .option.is-selected {
      color: var(--color-ink-950);
    }
    .option:active {
      transform: scale(0.96);
    }
  `,
})
export class SegmentedControl<T extends string> {
  readonly options = input.required<readonly T[]>();
  readonly label = input('Options');
  readonly value = model.required<T>();
  protected readonly selectedIndex = computed(() =>
    Math.max(0, this.options().indexOf(this.value())),
  );
}
