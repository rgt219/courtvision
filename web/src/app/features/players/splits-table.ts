import { Component, computed, input } from '@angular/core';
import { SplitLine } from '../../core/api/models';
import { bestScoring, recordText } from '../../core/players/splits';

/** One group of splits as a table; the row he scored the most in is marked. */
@Component({
  selector: 'cv-splits-table',
  host: { class: 'block' },
  template: `
    <div class="overflow-x-auto">
      <table class="w-full text-sm tabular-nums">
        <caption class="sr-only">
          {{ caption() }}
        </caption>
        <thead>
          <tr>
            <th scope="col" class="text-left">Split</th>
            <th scope="col" title="Games played">GP</th>
            <th scope="col" title="Wins and losses">W-L</th>
            @for (column of columns; track column.label) {
              <th scope="col" [title]="column.title">{{ column.label }}</th>
            }
          </tr>
        </thead>
        <tbody>
          @for (line of lines(); track line.label) {
            <tr [class.best]="line === best()">
              <th scope="row" class="text-left">{{ line.label }}</th>
              <td>{{ line.gamesPlayed }}</td>
              <td class="text-mist">{{ recordText(line) }}</td>
              @for (column of columns; track column.label) {
                <td [class.font-semibold]="column.key === 'pointsPerGame'">
                  {{ one(line[column.key]) }}
                </td>
              }
            </tr>
          } @empty {
            <tr>
              <td class="empty" [attr.colspan]="columns.length + 3">
                No games to split yet.
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `,
  styles: `
    th,
    td {
      padding: 0.5rem 0.6rem;
      text-align: right;
      white-space: nowrap;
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
    tbody th {
      font-weight: 600;
    }
    tr.best {
      background: color-mix(in oklab, var(--team, var(--color-ball-500)) 14%, transparent);
    }
    .empty {
      text-align: center;
      color: var(--color-mist);
    }
  `,
})
export class SplitsTable {
  readonly lines = input.required<SplitLine[]>();
  /** For screen readers: what these rows are, such as "His averages by month". */
  readonly caption = input('His averages, split');
  protected readonly recordText = recordText;
  protected readonly best = computed(() => bestScoring(this.lines()));
  protected readonly columns: { key: keyof SplitLine; label: string; title: string }[] = [
    { key: 'minutesPerGame', label: 'Min', title: 'Minutes per game' },
    { key: 'pointsPerGame', label: 'Pts', title: 'Points per game' },
    { key: 'reboundsPerGame', label: 'Reb', title: 'Rebounds per game' },
    { key: 'assistsPerGame', label: 'Ast', title: 'Assists per game' },
    { key: 'fieldGoalPct', label: 'FG%', title: 'Field goal percentage' },
    { key: 'threePointPct', label: '3P%', title: 'Three-point percentage' },
    { key: 'trueShootingPct', label: 'TS%', title: 'True shooting percentage' },
  ];

  protected one(value: SplitLine[keyof SplitLine]): string {
    return typeof value === 'number' ? value.toFixed(1) : '–';
  }
}
