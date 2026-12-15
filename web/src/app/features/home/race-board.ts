import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Category, RaceRow, formatStat, raceShares } from '../../core/leaders/leaders';
import { teamColors } from '../../core/teams/team-colors';

/**
 * The home page's races list, in B2's broadcast style: rank, name, a thick bar in the
 * player's team color, and a big number. Rows are tracked by position, so switching
 * tabs slides each bar to its new length instead of rebuilding the list.
 */
@Component({
  selector: 'cv-race-board',
  imports: [RouterLink],
  templateUrl: './race-board.html',
  styleUrl: './race-board.css',
})
export class RaceBoard {
  readonly category = input.required<Category>();
  readonly rows = input<RaceRow[] | null>(null); // null while the first race loads
  readonly failed = input(false);
  readonly retry = output<void>();

  protected readonly shares = computed(() => raceShares(this.rows() ?? []));
  /** Five placeholder rows for the first load, so the card has its final height at once. */
  protected readonly placeholders = [0, 1, 2, 3, 4];

  protected color(team: string | null): string {
    return teamColors(team ?? '').primary;
  }

  protected value(row: RaceRow): string {
    return formatStat(row.value, 1, this.category().signed);
  }
}
