import {
  Component,
  ElementRef,
  afterRenderEffect,
  computed,
  effect,
  inject,
  input,
  linkedSignal,
} from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { LeaderBoardRow, Page } from '../../core/api/models';
import { StatsApi } from '../../core/api/stats-api';
import {
  Position,
  TABLE_COLUMNS,
  TableQuery,
  formatStat,
  nextDir,
  parseColumn,
  parseDir,
  parsePage,
  parsePosition,
} from '../../core/leaders/leaders';
import { readableTextOn, teamColors } from '../../core/teams/team-colors';
import { Pager } from '../../shared/ui/pager';
import { SectionError } from '../../shared/ui/section-error';
const PAGE_SIZE = 25;
@Component({
  selector: 'cv-leader-table-page',
  imports: [RouterLink, Pager, SectionError],
  templateUrl: './leader-table-page.html',
  styleUrl: './leader-table-page.css',
})
export class LeaderTablePage {
  // ── The URL: /leaders/table?sort=reb&dir=desc&pos=c&page=2 ──
  readonly sort = input('PTS', { transform: parseColumn });
  readonly dir = input('desc', { transform: parseDir });
  readonly pos = input(null, { transform: parsePosition });
  readonly page = input(1, { transform: parsePage });
  private readonly stats = inject(StatsApi);
  private readonly title = inject(Title);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  protected readonly query = computed<TableQuery>(() => ({
    sort: this.sort(),
    dir: this.dir(),
    position: this.pos(),
    page: this.page(),
    size: PAGE_SIZE,
  }));
  protected readonly table = this.stats.leaderTable(this.query);
  /** The last page that arrived. Kept on screen (dimmed) while the next one loads, so the
table never blinks. */
  protected readonly shown = linkedSignal<
    Page<LeaderBoardRow> | undefined,
    Page<LeaderBoardRow> | undefined
  >({
    source: () => (this.table.hasValue() ? this.table.value() : undefined),
    computation: (next, previous) => next ?? previous?.value,
  });
  protected readonly columns = TABLE_COLUMNS;
  protected readonly positions: { value: Position | null; label: string }[] = [
    { value: null, label: 'All' },
    { value: 'G', label: 'Guards' },
    { value: 'F', label: 'Forwards' },
    { value: 'C', label: 'Centers' },
  ];
  protected readonly sortedColumn = computed(() =>
    TABLE_COLUMNS.find((c) => c.key === this.sort())!,
  );
  protected readonly range = computed(() => {
    const page = this.shown();
    if (!page || page.totalElements === 0) {
      return '';
    }
    const first = page.page * page.size + 1;
    return `${first}–${first + page.content.length - 1} of ${page.totalElements}`;
  });
  protected readonly nextDir = nextDir;
  protected readonly formatStat = formatStat;
  constructor() {
    effect(() =>
      this.title.setTitle(`Leaders by ${this.sortedColumn().title.toLowerCase()}
· CourtVision`),
    );
    // On a narrow screen the sorted column can be off to the right. After each render,
    // scroll the table sideways just enough to show it next to the sticky name column.
    afterRenderEffect(() => {
      this.sort();
      this.shown();
      const box = this.host.nativeElement.querySelector<HTMLElement>('.scroll');
      const sorted = box?.querySelector<HTMLElement>('th.is-sorted');
      const names = box?.querySelector<HTMLElement>('thead .player');
      if (!box || !sorted || !names) {
        return;
      }
      // Where things are on screen right now (the name column's box is where it's stuck)
      const view = box.getBoundingClientRect();
      const column = sorted.getBoundingClientRect();
      const stuck = names.getBoundingClientRect();
      if (column.left < stuck.right) {
        box.scrollLeft -= stuck.right - column.left; // hidden under the names: scroll left
      } else if (column.right > view.right) {
        box.scrollLeft += column.right - view.right; // past the right edge: scroll right
      }
    });
  }
  /** A cell's number, formatted for its column. */
  protected cell(row: LeaderBoardRow, field: keyof LeaderBoardRow, digits: number): string {
    const value = row[field];
    return typeof value === 'number' ? formatStat(value, digits, field === 'bpm') : '–';
  }
  protected badge(team: string | null): Record<string, string> {
    const color = teamColors(team ?? '').primary;
    return { background: color, color: readableTextOn(color) };
  }
}
