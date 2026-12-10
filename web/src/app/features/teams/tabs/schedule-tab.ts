import { DatePipe } from '@angular/common';
import {
  afterRenderEffect,
  Component,
  computed,
  ElementRef,
  inject,
  linkedSignal,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  MonthGroup,
  groupByMonth,
  latestMonthKey,
  marginShare,
  matchesQuery,
  scoreLine,
} from '../../../core/games/game-groups';
import { recordOf } from '../../../core/games/team-games';
import { readableTextOn, teamColors } from '../../../core/teams/team-colors';
import { SectionError } from '../../../shared/ui/section-error';
import { SegmentedControl } from '../../../shared/ui/segmented-control';
import { TeamStore } from '../team-store';
type Venue = 'All' | 'Home' | 'Away';

@Component({
  selector: 'cv-schedule-tab',
  imports: [DatePipe, RouterLink, SectionError, SegmentedControl],
  templateUrl: './schedule-tab.html',
  styleUrl: './schedule-tab.css',
})
export class ScheduleTab {
  protected readonly store = inject(TeamStore);

  protected readonly venues: readonly Venue[] = ['All', 'Home', 'Away'];
  protected readonly venue = signal<Venue>('All');
  protected readonly query = signal('');

  private readonly venueGames = computed(() => {
    const venue = this.venue();
    return this.store.teamGames().filter((g) => venue === 'All' || g.home === (venue === 'Home'));
  });

  protected readonly months = computed(() => groupByMonth(this.venueGames()));

  protected readonly selected = linkedSignal<MonthGroup[], string>({
    source: this.months,
    computation: (months, previous) =>
      previous && months.some((m) => m.key === previous.value)
        ? previous.value
        : latestMonthKey(months),
  });
  protected readonly searching = computed(() => this.query().trim() !== '');

  protected readonly shown = computed(() =>
    this.searching()
      ? groupByMonth(this.venueGames().filter((g) => matchesQuery(g, this.query())))
      : this.months().filter((m) => m.key === this.selected()),
  );

  protected readonly matches = computed(() => this.shown().flatMap((m) => m.games));
  protected readonly matchRecord = computed(() => recordOf(this.matches()));
  protected readonly winShare = computed(() => {
    const { wins, losses } = this.matchRecord();
    return wins + losses === 0 ? null : wins / (wins + losses);
  });

  protected readonly scoreLine = scoreLine;
  protected readonly marginShare = marginShare;
  protected readonly colorsOf = teamColors;
  protected readonly textOn = readableTextOn;

  protected pick(key: string): void {
    this.query.set('');
    this.selected.set(key);
  }

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  constructor() {
    afterRenderEffect(() => {
      this.selected();
      this.host.nativeElement
        .querySelector('.chip.is-active')
        ?.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    });
  }
}
