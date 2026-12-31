import { Component, computed, input } from '@angular/core';
import { CompareRow, tally } from '../../core/compare/compare';

@Component({
  selector: 'cv-compare-rows',
  template: `
    <div class="names">
      <span [style.color]="aColor()">{{ aName() }}</span>
      <span class="score">
        <b [style.color]="aColor()">{{ score().a }}</b>
        rows won
        <b [style.color]="bColor()">{{ score().b }}</b>
      </span>
      <span [style.color]="bColor()">{{ bName() }}</span>
    </div>
    <ul>
      @for (r of rows(); track r.label; let i = $index) {
        <li class="rise" [style.--i]="i">
          <span class="num" [class.better]="r.better === 'a'">{{ r.aText }}</span>
          <span class="label">{{ r.label }}</span>
          <span class="num right" [class.better]="r.better === 'b'">{{ r.bText }}</span>
          <span class="bar" aria-hidden="true">
            <i
              [style.flex-grow]="r.aShare"
              [style.background]="aColor()"
              [class.dim]="r.better === 'b'"
            ></i>
            <i
              [style.flex-grow]="1 - r.aShare"
              [style.background]="bColor()"
              [class.dim]="r.better === 'a'"
            ></i>
          </span>
        </li>
      }
    </ul>
  `,
  styles: `
    :host {
      display: block;
      padding: 1.25rem;
    }
    .names,
    ul {
      max-width: 46rem;
      margin-inline: auto;
    }
    .names {
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      align-items: baseline;
      gap: 1rem;
      margin-bottom: 1rem;
      font-weight: 800;
    }
    .names > span:last-child {
      text-align: right;
    }
    .score {
      color: var(--color-mist);
      font-size: 0.78rem;
      font-weight: 500;
      white-space: nowrap;
    }
    .score b {
      margin: 0 0.3rem;
      font-size: 1rem;
    }
    ul {
      display: grid;
      gap: 0.75rem;
    }
    li {
      display: grid;
      grid-template-columns: 4.5rem 1fr 4.5rem;
      align-items: baseline;
      row-gap: 0.3rem;
    }
    .label {
      color: var(--color-mist);
      font-size: 0.85rem;
      text-align: center;
    }
    .num {
      color: var(--color-mist);
      font-size: 1.05rem;
      font-variant-numeric: tabular-nums;
    }
    .right {
      text-align: right;
    }
    .num.better {
      color: var(--color-chalk);
      font-weight: 700;
    }
    .bar {
      display: flex;
      grid-column: 1 / -1;
      gap: 3px;
      height: 6px;
    }
    .bar i {
      border-radius: 9999px;
      transition: flex-grow 400ms var(--ease-out-expo);
    }
    /* the side that lost the row fades back */
    .bar i.dim {
      opacity: 0.35;
    }
  `,
})
export class CompareRows {
  readonly rows = input.required<readonly CompareRow[]>();
  readonly aName = input('');
  readonly bName = input('');
  readonly aColor = input('#64748b');
  readonly bColor = input('#64748b');

  protected readonly score = computed(() => tally(this.rows()));
}
