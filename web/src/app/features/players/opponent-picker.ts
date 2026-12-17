import { Component, inject, input } from '@angular/core';
import { Router } from '@angular/router';
import { TeamsApi } from '../../core/api/teams-api';

/** A team dropdown that opens the player's head-to-head page against the team picked. */
@Component({
  selector: 'cv-opponent-picker',
  host: { class: 'block' },
  template: `
    <label class="picker">
      <span>{{ label() }}</span>
      <select [disabled]="!teams.hasValue()" (change)="open($event)">
        <option value="" disabled [selected]="selected() === null">Pick a team</option>
        @if (teams.hasValue()) {
          @for (team of teams.value(); track team.id) {
            <option [value]="team.id" [selected]="team.id === selected()">
              {{ team.fullName }}
            </option>
          }
        }
      </select>
    </label>
  `,
  styles: `
    .picker {
      display: flex;
      align-items: center;
      gap: 0.6rem;
      font-size: 0.85rem;
      color: var(--color-mist);
    }
    select {
      min-width: 13rem;
      border-radius: 9999px;
      padding: 0.45rem 0.9rem;
      background: var(--color-ink-700);
      color: var(--color-chalk);
      font-weight: 600;
      box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.08);
    }
    select:focus-visible {
      outline: 2px solid var(--team, var(--color-ball-400));
      outline-offset: 2px;
    }
  `,
})
export class OpponentPicker {
  readonly playerId = input.required<number>();
  /** The team already shown, if any. */
  readonly selected = input<number | null>(null);
  readonly label = input('Against');
  private readonly router = inject(Router);
  protected readonly teams = inject(TeamsApi).list();

  protected open(event: Event): void {
    const teamId = Number((event.target as HTMLSelectElement).value);
    if (teamId) {
      void this.router.navigate(['/players', this.playerId(), 'vs', teamId]);
    }
  }
}
