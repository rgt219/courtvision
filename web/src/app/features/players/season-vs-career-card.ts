import { Component, input } from '@angular/core';
import { Comparison, changeText } from '../../core/players/season-vs-career';

/** A row per stat: the season shown, his career average, and the change between them. */
@Component({
  selector: 'cv-season-vs-career',
  host: { class: 'block' },
  template: `
    <table class="w-full text-sm tabular-nums">
      <caption class="sr-only">
        {{ seasonText() }} averages against his career averages
      </caption>
      <thead>
        <tr>
          <th scope="col" class="text-left">Per game</th>
          <th scope="col">{{ seasonText() }}</th>
          <th scope="col">Career</th>
          <th scope="col"><span class="sr-only">Change</span></th>
      </tr>
      </thead>
      <tbody>
        @for (row of rows(); track row.label) {
          <tr>
            <th scope="row" class="text-left">{{ row.label }}</th>
            <td class="font-semibold">{{ one(row.season) }}</td>
            <td class="text-mist">{{ one(row.career) }}</td>
            <td>
              <span
                class="change"
                [class.up]="row.change !== null && row.change > 0"
                [class.down]="row.change !== null && row.change < 0"
                >{{ changeText(row.change) }}</span
              >
            </td>
          </tr>
        }
      </tbody>
    </table>
  `,
  styles: `
    th,
    td {
      padding: 0.45rem 0.5rem;
      text-align: right;
    }
    thead th {
      font-size: 0.7rem;
      font-weight: 600;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: var(--color-mist);
    }
    tbody tr {
      border-top: 1px solid rgb(255 255 255 / 0.05);
    }
    .change {
      display: inline-block;
      min-width: 3.2rem;
      border-radius: 9999px;
      padding: 0.1rem 0.5rem;
      font-size: 0.8rem;
      font-weight: 600;
      color: var(--color-mist);
      background: rgb(255 255 255 / 0.05);
    }
    .change.up {
      color: var(--color-court-400);
      background: color-mix(in oklab, var(--color-court-400) 14%, transparent);
    }
    .change.down {
      color: var(--color-ball-400);
      background: color-mix(in oklab, var(--color-ball-400) 14%, transparent);
    }
  `,
})
export class SeasonVsCareerCard {
  readonly rows = input.required<Comparison[]>();
  /** "2025-26", for the column heading. */
  readonly seasonText = input.required<string>();
  protected readonly changeText = changeText;

  protected one(value: number | null): string {
    return value === null ? '–' : value.toFixed(1);
  }
}
