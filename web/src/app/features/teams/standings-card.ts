import {
  Component,
  booleanAttribute,
  computed,
  inject,
  input,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TeamsApi } from '../../core/api/teams-api';
import { DEFAULT_SEASON, seasonLabel } from '../../core/season';
import { gamesBehindLabel, pctLabel, standings } from '../../core/teams/standings';
import { teamColors } from '../../core/teams/team-colors';
import { SectionError } from '../../shared/ui/section-error';

/**
 * Both conferences' standings for a season, from /teams and /teams/ratings. Compact shows
 * the top 10 (6 safe, 7 to 10 in the play-in) until "Show all 15"; highlight tints teams.
 */
@Component({
  selector: 'cv-standings-card',
  imports: [RouterLink, SectionError],
  template: `
    <div class="head">
      <h2 class="font-display">{{ heading() }}</h2>
      @if (compact()) {
        <button
          type="button"
          class="chip"
          [attr.aria-pressed]="expanded()"
          (click)="expanded.set(!expanded())"
        >
          {{ expanded() ? 'Top 10' : 'Show all 15' }}
        </button>
      }
    </div>
    @if (tables(); as conferences) {
      <div class="tables">
        @for (c of conferences; track c.conference) {
          <table>
            <caption>
              {{
                c.conference
              }}
            </caption>
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">Team</th>
                <th scope="col">W</th>
                <th scope="col">L</th>
                <th scope="col">PCT</th>
                <th scope="col">GB</th>
              </tr>
            </thead>
            <tbody>
              @for (r of c.rows; track r.teamId) {
                @if (!compact() || expanded() || r.rank <= 10) {
                  <tr
                    [class.mark]="isHighlighted(r.teamId)"
                    [class.cut]="r.rank === 6 || r.rank === 10"
                    [style.--team]="color(r.abbreviation)"
                  >
                    <td class="rank">{{ r.rank }}</td>
                    <td>
                      <a [routerLink]="['/teams', r.teamId]">{{ r.abbreviation }}</a>
                      <span class="name">{{ r.name }}</span>
                    </td>
                    <td>{{ r.wins }}</td>
                    <td>{{ r.losses }}</td>
                    <td>{{ pct(r.pct) }}</td>
                    <td>{{ gb(r.gamesBehind) }}</td>
                  </tr>
                }
              }
            </tbody>
          </table>
        }
      </div>
      <p class="note">
        Updated each morning. 1 to 6 go to the playoffs; 7 to 10 to the play-in.
      </p>
    } @else if (failed()) {
      <cv-section-error message="Couldn't load the standings" (retry)="reload()" />
    } @else {
      <div class="skeleton" style="height: 20rem"></div>
    }
  `,
  styleUrl: './standings-card.css',
})
export class StandingsCard {
  readonly season = input(DEFAULT_SEASON);
  readonly highlight = input<readonly number[]>([]);
  readonly compact = input(false, { transform: booleanAttribute });

  private readonly api = inject(TeamsApi);
  private readonly teams = this.api.list();
  private readonly ratings = this.api.ratings(this.season);

  protected readonly expanded = signal(false);
  protected readonly heading = computed(() =>
    this.season() === DEFAULT_SEASON
      ? 'Standings'
      : `${seasonLabel(this.season())} final standings`,
  );
  protected readonly tables = computed(() =>
    this.teams.hasValue() && this.ratings.hasValue()
      ? standings(this.teams.value(), this.ratings.value())
      : null,
  );
  protected readonly failed = computed(
    () => !!this.teams.error() || !!this.ratings.error(),
  );

  protected readonly pct = pctLabel;
  protected readonly gb = gamesBehindLabel;

  protected isHighlighted(teamId: number): boolean {
    return this.highlight().includes(teamId);
  }

  protected color(abbreviation: string): string {
    return teamColors(abbreviation).primary;
  }

  protected reload(): void {
    this.teams.reload();
    this.ratings.reload();
  }
}
