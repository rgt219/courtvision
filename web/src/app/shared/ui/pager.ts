import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { pageWindow } from '../../core/page-window';
/**
 * Page links that change only ?page= in the URL, so Back, refresh and shared links all work.
 * Usage: <cv-pager [page]="2" [totalPages]="13" /> (page counts from 1)
 */
@Component({
  selector: 'cv-pager',
  imports: [RouterLink],
  template: `
    @if (totalPages() > 1) {
      <nav class="pager" aria-label="Pages">
        <a
          class="step"
          [class.is-off]="page() === 1"
          [attr.aria-disabled]="page() === 1"
          [routerLink]="[]"
          [queryParams]="{ page: page() > 2 ? page() - 1 : null }"
          queryParamsHandling="merge"
          aria-label="Previous page"
          ><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 6l-6 6 6 6" /></svg
        ></a>
        @for (item of items(); track $index) {
          @if (item === 'gap') {
            <span class="gap" aria-hidden="true">…</span>
          } @else {
            <a
              class="num"
              [class.is-current]="item === page()"
              [attr.aria-current]="item === page() ? 'page' : null"
              [routerLink]="[]"
              [queryParams]="{ page: item === 1 ? null : item }"
              queryParamsHandling="merge"
              >{{ item }}</a
            >
          }
        }
        <a
          class="step"
          [class.is-off]="page() === totalPages()"
          [attr.aria-disabled]="page() === totalPages()"
          [routerLink]="[]"
          [queryParams]="{ page: page() < totalPages() ? page() + 1 : page() }"
          queryParamsHandling="merge"
          aria-label="Next page"
          ><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" /></svg
        ></a>
      </nav>
    }
  `,
  styles: `
    .pager {
      display: flex;
      align-items: center;
      gap: 0.25rem;
    }
    .num,
    .step {
      display: grid;
      place-items: center;
      min-width: 2.25rem;
      height: 2.25rem;
      padding: 0 0.5rem;
      border-radius: 9999px;
      color: var(--color-mist);
      font-size: 0.875rem;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      transition:
        color 150ms,
        background 150ms,
        transform 250ms var(--ease-spring);
    }
    .num:hover,
    .step:hover {
      color: var(--color-chalk);
      background: var(--color-ink-800);
    }
    .num:active,
    .step:active {
      transform: scale(0.92);
    }
    .num.is-current {
      background: linear-gradient(180deg, var(--color-ball-400), var(--color-ball-600));
      color: var(--color-ink-950);
      box-shadow: 0 8px 20px -10px rgb(255 122 26 / 0.9);
    }
    .step svg {
      width: 1rem;
      height: 1rem;
      fill: none;
      stroke: currentColor;
      stroke-width: 2;
      stroke-linecap: round;
      stroke-linejoin: round;
    }
    .step.is-off {
      opacity: 0.3;
      pointer-events: none;
    }
    .gap {
      padding: 0 0.25rem;
      color: var(--color-mist);
    }
  `,
})
export class Pager {
  readonly page = input.required<number>();
  readonly totalPages = input.required<number>();
  protected readonly items = computed(() => pageWindow(this.page(), this.totalPages()));
}
