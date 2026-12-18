import { Component, computed, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { DEFAULT_SEASON, allSeasons, seasonLabel } from '../../core/season';

/**
 * A season dropdown. Picking a season puts it in the URL (?season=1985) and keeps the rest
 * of the address; the page reads it from there. The current season is no parameter at all.
 */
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
  /** The season the page shows. */
  readonly season = input.required<number>();
  /** The seasons to offer, newest first: every season since 1979-80 unless given. */
  readonly seasons = input<readonly number[] | null>(null);
  readonly label = input('Season');
  private readonly router = inject(Router);
  protected readonly seasonLabel = seasonLabel;

  /** The offered seasons, always including the one shown. */
  protected readonly options = computed(() => {
    const offered = this.seasons() ?? allSeasons();
    const all = new Set([...offered, this.season()]);
    return [...all].sort((a, b) => b - a);
  });

  protected open(event: Event): void {
    const season = Number((event.target as HTMLSelectElement).value);
    const url = this.router.parseUrl(this.router.url);
    const params = { ...url.queryParams };
    delete params['page']; // page 3 of 1985 isn't page 3 of 2026
    if (season === DEFAULT_SEASON) {
      delete params['season'];
    } else {
      params['season'] = String(season);
    }
    url.queryParams = params;
    void this.router.navigateByUrl(url);
  }
}
