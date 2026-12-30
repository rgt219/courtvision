import { Component, computed, inject, input } from '@angular/core';
import { GamesApi } from '../../core/api/games-api';
import { Game } from '../../core/api/models';
import { Totals } from '../../core/games/box-score';
import { comparisonRows } from '../../core/games/game-context';
import { gameSides } from '../../core/games/game-detail';
import { TeamComparison } from './team-comparison';

/**
 * The full team comparison: box totals, the four scoring breakdowns and the game's flow.
 * Created inside @defer, so its two requests run in the browser.
 */
@Component({
  selector: 'cv-matchup-context',
  imports: [TeamComparison],
  template: `
    <cv-team-comparison
      [rows]="rows()"
      [away]="sides().away"
      [home]="sides().home"
      [flow]="flow.hasValue() ? flow.value() : null"
    />
  `,
  styles: `
    :host {
      display: block;
    }
  `,
})
export class MatchupContext {
  readonly game = input.required<Game>();
  readonly awayTotals = input.required<Totals>();
  readonly homeTotals = input.required<Totals>();
  private readonly api = inject(GamesApi);

  private readonly id = computed(() => this.game().id);
  protected readonly flow = this.api.flow(this.id);
  private readonly teamStats = this.api.teamStats(this.id);

  protected readonly sides = computed(() =>
    gameSides(this.game().homeTeam.abbreviation, this.game().visitorTeam.abbreviation),
  );
  protected readonly rows = computed(() => {
    const stats = this.teamStats.hasValue() ? this.teamStats.value() : [];
    const find = (team: string) => stats.find((s) => s.team === team) ?? null;
    return comparisonRows(
      this.awayTotals(),
      this.homeTotals(),
      {
        away: find(this.game().visitorTeam.abbreviation),
        home: find(this.game().homeTeam.abbreviation),
      },
      this.flow.hasValue() ? this.flow.value() : null,
    );
  });
}
