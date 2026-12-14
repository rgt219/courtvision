import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TeamSummary } from '../../core/api/models';
import { StatKey, TeamBox, columnBest, gameScore, madeOf, minutesLabel, pctOf } from '../../core/games/box-score';
type Column = { key: StatKey; label: string; title: string };
const COLUMNS: Column[] = [
  { key: 'pts', label: 'PTS', title: 'Points' },
  { key: 'reb', label: 'REB', title: 'Rebounds' },
  { key: 'ast', label: 'AST', title: 'Assists' },
  { key: 'stl', label: 'STL', title: 'Steals' },
  { key: 'blk', label: 'BLK', title: 'Blocks' },
  { key: 'turnover', label: 'TO', title: 'Turnovers' },
];
/** One team's box score: players, a totals row, and who didn't play. */
@Component({
  selector: 'cv-box-table',
  imports: [RouterLink],
  templateUrl: './box-table.html',
  styleUrl: './box-table.css',
  host: { '[style.--team]': 'color()' },
})
export class BoxTable {
  readonly team = input.required<TeamSummary>();
  readonly box = input.required<TeamBox>();
  readonly color = input.required<string>();
  readonly starId = input<number | null>(null);
  readonly maxPoints = input(1);
  protected readonly columns = COLUMNS;
  protected readonly best = computed(() =>
    columnBest(
      this.box().players,
      COLUMNS.map((c) => c.key),
    ),
  );
  protected readonly dnpNames = computed(() =>
    this.box()
      .dnp.map((p) => p.playerName)
      .join(', '),
  );
  protected readonly gameScore = gameScore;
  protected readonly madeOf = madeOf;
  protected readonly minutesLabel = minutesLabel;
  protected readonly pctOf = pctOf;
}
