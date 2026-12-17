import { DatePipe } from '@angular/common';
import { Component, computed, input, signal } from '@angular/core';
import { GameLogLine } from '../../core/api/models';
import { RouterLink } from '@angular/router';
import { minutesLabel } from '../../core/games/box-score';
import { bestGameIndex } from './game-log-geometry';
const COLLAPSED = 10;
/** The game log, newest game first: the last 10 by default, with a button to show the rest. */
@Component({
  selector: 'cv-game-log-table',
  imports: [DatePipe, RouterLink],
  host: { class: 'block' },
  template: `
    <div class="overflow-x-auto">
      <table class="w-full text-sm tabular-nums">
        <caption class="sr-only">
          Game log, newest game first
        </caption>
        <thead>
          <tr>
            <th scope="col" class="text-left">Date</th>
            <th scope="col" class="text-left">Opp</th>
            <th scope="col">Min</th>
            <th scope="col">Pts</th>
            <th scope="col">Reb</th>
            <th scope="col">Ast</th>
            <th scope="col">Stl</th>
            <th scope="col">Blk</th>
            <th scope="col">TO</th>
            <th scope="col">FG</th>
            <th
              scope="col"
              title="Hollinger's Game Score: one number for a whole box-score
line"
            >
              GmSc
            </th>
          </tr>
        </thead>
        <tbody>
          @for (row of visible(); track row.line.gameNumber) {
            <tr [class.best]="row.best" animate.enter="rise">
              <td class="text-left">{{ row.line.gameDate | date: 'MMM d' }}</td>
              <td class="text-left">
                {{ row.line.home ? 'vs' : '@' }}
                <a
                  class="opp"
                  [routerLink]="['/players', playerId(), 'vs', row.line.opponentId]"
                  [title]="'Career against ' + row.line.opponent"
                  >{{ row.line.opponent }}</a
                >
              </td>
              <td class="text-left">{{ row.line.home ? 'vs' : '@' }} {{ row.line.opponent }}</td>
              <td>{{ minutesLabel(row.line.minutes) }}</td>
              <td class="font-semibold">{{ row.line.pts ?? '–' }}</td>
              <td>{{ row.line.reb ?? '–' }}</td>
              <td>{{ row.line.ast ?? '–' }}</td>
              <td>{{ row.line.stl ?? '–' }}</td>
              <td>{{ row.line.blk ?? '–' }}</td>
              <td>{{ row.line.turnover ?? '–' }}</td>
              <td>{{ row.line.fgm ?? 0 }}-{{ row.line.fga ?? 0 }}</td>
              <td>
                {{ row.line.gameScore?.toFixed(1) ?? '–' }}
                @if (row.best) {
                  <span class="star" title="Best game of the season">★</span>
                }
              </td>
            </tr>
          }
        </tbody>
      </table>
    </div>
    @if (lines().length > collapsed) {
      <button
        type="button"
        class="toggle"
        [attr.aria-expanded]="showAll()"
        (click)="showAll.set(!showAll())"
      >
        {{ showAll() ? 'Show the last ' + collapsed : 'Show all ' + lines().length + ' games' }}
      </button>
    }
  `,
  styles: `
    th {
      padding: 0.5rem 0.6rem;
      text-align: right;
      font-size: 0.7rem;
      font-weight: 600;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: var(--color-mist);
      white-space: nowrap;
    }
    td {
      padding: 0.55rem 0.6rem;
      text-align: right;
      white-space: nowrap;
      border-top: 1px solid rgb(255 255 255 / 0.05);
    }
    tbody tr {
      transition: background-color 150ms;
    }
    tbody tr:hover {
      background: rgb(255 255 255 / 0.03);
    }
    tr.best {
      background: color-mix(in oklab, var(--team, var(--color-ball-500)) 12%, transparent);
    }
    .opp {
      font-weight: 600;
      text-decoration: underline dotted rgb(255 255 255 / 0.3);
      text-underline-offset: 3px;
      transition: color 150ms;
    }
    .opp:hover {
      color: var(--team, var(--color-ball-400));
    }
    .star {
      margin-left: 0.25rem;
      color: var(--team, var(--color-ball-400));
    }
    .toggle {
      margin-top: 1rem;
      border-radius: 9999px;
      padding: 0.4rem 1rem;
      background: var(--color-ink-700);
      font-size: 0.85rem;
      font-weight: 600;
      transition:
        background-color 150ms,
        transform 150ms;
    }
    .toggle:hover {
      background: var(--color-ink-600);
    }
    .toggle:active {
      transform: scale(0.96);
    }
  `,
})
export class GameLogTable {
  /** Oldest game first, as the API sends them. */
  readonly lines = input.required<GameLogLine[]>();
  readonly playerId = input.required<number>();
  protected readonly collapsed = COLLAPSED;
  protected readonly showAll = signal(false);
  protected readonly minutesLabel = minutesLabel;
  /** Newest first; each row knows whether it's the season's best game. */
  protected readonly visible = computed(() => {
    const best = bestGameIndex(this.lines());
    const rows = this.lines()
      .map((line, i) => ({ line, best: i === best }))
      .reverse();
    return this.showAll() ? rows : rows.slice(0, COLLAPSED);
  });
}
