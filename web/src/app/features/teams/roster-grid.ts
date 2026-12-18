import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Player } from '../../core/api/models';
@Component({
  selector: 'cv-roster-grid',
  imports: [RouterLink],
  template: `
    <h2 class="mb-4 font-display text-2xl font-bold">Roster</h2>
    <ul class="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      @for (player of players(); track player.id; let i = $index) {
        <li animate.enter="rise" [style.--i]="i">
          <a
            class="player"
            [routerLink]="['/players', player.id]"
            queryParamsHandling="preserve"
          >
            <span class="jersey font-display" aria-hidden="true"
              >{{ player.jerseyNumber ?? '–' }}
            </span>
            <span class="min-w-0">
              <span class="block truncate font-semibold"
                >{{ player.firstName }} {{ player.lastName }}</span
              >
              <span class="block truncate text-sm text-mist">
                {{ details(player) }}
              </span>
            </span>
          </a>
        </li>
      } @empty {
        <li class="col-span-full rounded-2xl bg-ink-800 p-8 text-center text-mist">
          No players linked to this team yet.
        </li>
      }
    </ul>
  `,
  styles: `
    .player {
      display: flex;
      align-items: center;
      gap: 0.9rem;
      padding: 0.8rem 1rem;
      border-radius: 1rem;
      background: var(--color-ink-800);
      box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.05);
      transition:
        transform 400ms var(--ease-spring),
        box-shadow 250ms;
    }
    .player:hover {
      transform: translateY(-3px);
      box-shadow: inset 0 0 0 1px
        color-mix(in oklab, var(--team, var(--color-ball-500)) 45%, transparent);
    }
    .jersey {
      display: grid;
      flex: none;
      place-items: center;
      width: 2.75rem;
      height: 2.75rem;
      border-radius: 0.8rem;
      background: color-mix(in oklab, var(--team, var(--color-ball-500)) 18%, var(--color-ink700));
      color: var(--team, var(--color-ball-400));
      font-weight: 700;
    }
  `,
})
export class RosterGrid {
  readonly players = input.required<Player[]>();
  /** "C · 6-11 · 284 lb", skipping anything the API doesn't have. */
  protected details(player: Player): string {
    const parts = [
      player.position,
      player.height,
      player.weightLbs ? `${player.weightLbs} lb` : null,
    ];
    return parts.filter((part) => !!part).join(' · ') || 'No details yet';
  }
}
