import { Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { DEFAULT_SEASON, allSeasons, seasonLabel } from '../../core/season';

@Component({
  selector: 'cv-season-picker',
  host: { class: 'block' },
  template: `
    <label class="picker">
      <span>{{ label() }}</span>
      <select (change)="open($event)">
        @for (option of options(); track option) {
          <option [value]="option" [selected]="option === season()">
            {{ seasonLabel(option) }}
          </option>
        }
      </select>
    </label>
  `,
  styles: `
    .picker {
      display: inline-flex;
      align-items: center;
      gap: 0.6rem;
      font-size: 0.85rem;
      color: var(--color-mist);
    }
    select {
      border-radius: 9999px;
      padding: 0.4rem 0.9rem;
      background: var(--color-ink-700);
      color: var(--color-chalk);
      font-weight: 600;
      font-variant-numeric: tabular-nums;
      box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.08);
    }
    select:focus-visible {
      outline: 2px solid var(--team, var(--color-ball-400));
      outline-offset: 2px;
    }
  `,
})
export class SeasonPicker {
  readonly season = input.required<number>();
  readonly seasons = input<readonly number[] | null>(null);
  readonly label = input('Season');
  readonly param = input('season');
  private readonly router = inject(Router);
  protected readonly seasonLabel = seasonLabel;

  protected readonly options = computed(() => {
    const offered = this.seasons() ?? allSeasons();
    const all = new Set([...offered, this.season()]);
    return [...all].sort((a, b) => b - a);
  });

  protected open(event: Event): void {
    const season = Number((event.target as HTMLSelectElement).value);
    const url = this.router.parseUrl(this.router.url);
    const params = { ...url.queryParams };
    delete params['page'];
    if (season === DEFAULT_SEASON) {
      delete params[this.param()];
    } else {
      params[this.param()] = String(season);
    }
    url.queryParams = params;
    void this.router.navigateByUrl(url);
  }
}
