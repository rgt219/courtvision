import { DatePipe } from '@angular/common';
import { Component, computed, input, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TeamGame } from '../../core/games/team-games';
import { SegmentedControl } from '../../shared/ui/segmented-control';
type Venue = 'All' | 'Home' | 'Away';
@Component({
  selector: 'cv-schedule-list',
  imports: [DatePipe, RouterLink, SegmentedControl],
  templateUrl: './schedule-list.html',
  styleUrl: './schedule-list.css',
})
export class ScheduleList {
  readonly games = input.required<TeamGame[]>();
  protected readonly venues: readonly Venue[] = ['All', 'Home', 'Away'];
  protected readonly venue = signal<Venue>('All');
  protected readonly visible = computed(() => {
    const venue = this.venue();
    return this.games().filter((g) => venue === 'All' || g.home === (venue === 'Home'));
  });
}
