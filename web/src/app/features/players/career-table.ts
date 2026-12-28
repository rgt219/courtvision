import { DecimalPipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Career, CareerLine } from '../../core/api/models';
import { seasonLabel, seasonQuery } from '../../core/season';

/** Every regular season he played, newest first, with the career line at the bottom. */
@Component({
  selector: 'cv-career-table',
  imports: [DecimalPipe, RouterLink],
  host: { class: 'block' },
  template: `
    <p class="totals">
      <b>{{ career().totals.points | number }}</b> points ·
      <b>{{ career().totals.rebounds | number }}</b> rebounds ·
      <b>{{ career().totals.assists | number }}</b> assists in
      <b>{{ career().totals.gamesPlayed | number }}</b> games
    </p>
    <div class="overflow-x-auto">
      <table class="w-full text-sm tabular-nums">
        <caption class="sr-only">
          His regular-season averages, a row per season, newest first
        </caption>
        <thead>
          <tr>
            <th scope="col" class="text-left">Season</th>
            <th scope="col" class="text-left">Team</th>
            @for (column of columns; track column.label) {
              <th scope="col" [title]="column.title">{{ column.label }}</th>
            }
          </tr>
        </thead>
        <tbody>
          @for (line of career().seasons; track line.season) {
            <tr [class.shown]="line.season === season()">
              <th scope="row" class="text-left">
                <a
                  [routerLink]="[]"
                  [queryParams]="seasonQuery(line.season)"
                  [attr.aria-current]="line.season === season() ? 'true' : null"
                  >{{ seasonLabel(line.season!) }}</a
                >
              </th>
              <td class="text-left">{{ line.team }}</td>
              @for (column of columns; track column.label) {
                <td [class.font-semibold]="column.key === 'pointsPerGame'">
                  {{ cell(line, column.key) }}
                </td>
              }
            </tr>
          }
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" class="text-left">Career</th>
            <td class="text-left">{{ seasonCount() }}</td>
            @for (column of columns; track column.label) {
              <td>{{ cell(career().totals, column.key) }}</td>
            }
          </tr>
        </tfoot>
      </table>
    </div>
  `,
  styles: `
    .totals {
      margin-bottom: 0.9rem;
      color: var(--color-mist);
      font-size: 0.9rem;
    }
    .totals b {
      color: var(--color-chalk);
    }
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
    tbody tr,
    tfoot tr {
      border-top: 1px solid rgb(255 255 255 / 0.05);
    }
    tbody th a {
      font-weight: 600;
      text-decoration: underline dotted rgb(255 255 255 / 0.3);
      text-underline-offset: 3px;
    }
    tbody th a:hover {
      color: var(--team, var(--color-ball-400));
    }
    tr.shown {
      background: color-mix(in oklab, var(--team, var(--color-ball-500)) 14%, transparent);
    }
    tfoot {
      font-weight: 700;
    }
    tfoot tr {
      border-top: 2px solid rgb(255 255 255 / 0.12);
    }
  `,
})
export class CareerTable {
  readonly career = input.required<Career>();
  /** The season the page shows: its row is highlighted. */
  readonly season = input.required<number>();
  protected readonly seasonLabel = seasonLabel;
  protected readonly seasonQuery = seasonQuery;
  protected readonly columns: { key: keyof CareerLine; label: string; title: string }[] = [
    { key: 'gamesPlayed', label: 'GP', title: 'Games played' },
    { key: 'minutesPerGame', label: 'Min', title: 'Minutes per game' },
    { key: 'pointsPerGame', label: 'Pts', title: 'Points per game' },
    { key: 'reboundsPerGame', label: 'Reb', title: 'Rebounds per game' },
    { key: 'assistsPerGame', label: 'Ast', title: 'Assists per game' },
    { key: 'stealsPerGame', label: 'Stl', title: 'Steals per game' },
    { key: 'blocksPerGame', label: 'Blk', title: 'Blocks per game' },
    { key: 'fieldGoalPct', label: 'FG%', title: 'Field goal percentage' },
    { key: 'threePointPct', label: '3P%', title: 'Three-point percentage' },
    { key: 'freeThrowPct', label: 'FT%', title: 'Free throw percentage' },
    { key: 'trueShootingPct', label: 'TS%', title: 'True shooting percentage' },
  ];
  protected readonly seasonCount = computed(() => {
    const count = this.career().seasons.length;
    return `${count} ${count === 1 ? 'season' : 'seasons'}`;
  });

  /** Games as a whole number, everything else to one decimal; '–' when not recorded. */
  protected cell(line: CareerLine, key: keyof CareerLine): string {
    const value = line[key];
    if (typeof value !== 'number') {
      return '–';
    }
    return key === 'gamesPlayed' ? String(value) : value.toFixed(1);
  }
}
