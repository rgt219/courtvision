import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BoxScoreLine } from '../../core/api/models';
import { topPerformers } from '../../core/games/game-context';
import { TeamSide } from '../../core/games/game-detail';

/** The game's leader in points, rebounds, assists and threes, one small card each. */
@Component({
  selector: 'cv-top-performers',
  imports: [RouterLink],
  template: `
    <h2 class="font-display">Top performers</h2>
    <ul>
      @for (top of tops(); track top.label) {
        <li [style.--team]="color(top.team)">
          <span class="label">{{ top.label }}</span>
          <span class="value font-display">{{ top.value }}</span>
          <a class="name" [routerLink]="['/players', top.playerId]">{{
            top.playerName
          }}</a>
          <span class="team">{{ top.team }}</span>
        </li>
      }
    </ul>
  `,
  styles: `
    :host {
      display: block;
    }
    h2 {
      margin-bottom: 0.75rem;
      font-size: 1.1rem;
      font-weight: 700;
    }
    ul {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(10rem, 1fr));
      gap: 0.75rem;
    }
    li {
      display: grid;
      gap: 0.15rem;
      padding: 0.85rem 1rem;
      border-radius: 0.9rem;
      background: rgb(6 8 14 / 0.4);
      box-shadow: inset 3px 0 0 var(--team);
    }
    .label {
      color: var(--color-mist);
      font-size: 0.75rem;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
    }
    .value {
      font-size: 2rem;
      font-weight: 700;
      line-height: 1.1;
    }
    .name {
      font-weight: 600;
    }
    .name:hover {
      color: var(--color-ball-400);
    }
    .team {
      color: var(--team);
      font-size: 0.8rem;
      font-weight: 700;
    }
  `,
})
export class TopPerformers {
  readonly lines = input.required<readonly BoxScoreLine[]>();
  readonly home = input.required<TeamSide>();
  readonly away = input.required<TeamSide>();

  protected readonly tops = computed(() => topPerformers(this.lines()));

  protected color(team: string): string {
    return team === this.home().abbreviation ? this.home().color : this.away().color;
  }
}
