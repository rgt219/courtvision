import { Component, input } from '@angular/core';
import { GameFlow } from '../../core/api/models';
import { ComparisonRow } from '../../core/games/game-context';
import { TeamSide } from '../../core/games/game-detail';

/** Both teams side by side, stat by stat: a bar split by share, the better one bright. */
@Component({
  selector: 'cv-team-comparison',
  template: `
    <h2 class="font-display">Team comparison</h2>
    <div class="teams">
      <span [style.color]="away().color">{{ away().abbreviation }}</span>
      <span [style.color]="home().color">{{ home().abbreviation }}</span>
    </div>
    <ul>
      @for (r of rows(); track r.label) {
        <li>
          <span class="num" [class.better]="r.better === 'away'">{{ r.awayText }}</span>
          <span class="label">{{ r.label }}</span>
          <span class="num right" [class.better]="r.better === 'home'">{{
            r.homeText
          }}</span>
          <span class="bar" aria-hidden="true">
            <i [style.flex-grow]="r.awayShare" [style.background]="away().color"></i>
            <i [style.flex-grow]="1 - r.awayShare" [style.background]="home().color"></i>
          </span>
        </li>
      }
    </ul>
    @if (flow(); as f) {
      @if (f.homeBiggestLead + f.visitorBiggestLead > 0) {
        <p class="footer">
          Lead changes <b>{{ f.leadChanges }}</b> · Times tied <b>{{ f.timesTied }}</b>
        </p>
      }
    }
  `,
  styles: `
    :host {
      display: block;
    }
    /* full width on the page, so keep the bars a readable length */
    .teams,
    ul,
    .footer {
      max-width: 46rem;
      margin-inline: auto;
    }
    h2 {
      margin-bottom: 0.75rem;
      font-size: 1.1rem;
      font-weight: 700;
    }
    .teams {
      display: flex;
      justify-content: space-between;
      margin-bottom: 0.5rem;
      font-weight: 800;
      letter-spacing: 0.08em;
    }
    ul {
      display: grid;
      gap: 0.7rem;
    }
    li {
      display: grid;
      grid-template-columns: 4rem 1fr 4rem;
      align-items: baseline;
      row-gap: 0.3rem;
    }
    .label {
      color: var(--color-mist);
      font-size: 0.85rem;
      text-align: center;
    }
    .num {
      color: var(--color-mist);
      font-variant-numeric: tabular-nums;
    }
    .right {
      text-align: right;
    }
    .better {
      color: var(--color-chalk);
      font-weight: 700;
    }
    .bar {
      display: flex;
      grid-column: 1 / -1;
      gap: 2px;
      height: 0.35rem;
      overflow: hidden;
      border-radius: 9999px;
    }
    .bar i {
      flex-basis: 0;
      opacity: 0.85;
    }
    .footer {
      margin-top: 1rem;
      color: var(--color-mist);
      font-size: 0.85rem;
      text-align: center;
    }
    .footer b {
      color: var(--color-chalk);
    }
  `,
})
export class TeamComparison {
  readonly rows = input.required<readonly ComparisonRow[]>();
  readonly away = input.required<TeamSide>();
  readonly home = input.required<TeamSide>();
  readonly flow = input<GameFlow | null>(null);
}
