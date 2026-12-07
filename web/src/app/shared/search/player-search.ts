import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Router } from '@angular/router';
import {
  Observable,
  catchError,
  debounceTime,
  distinctUntilChanged,
  map,
  of,
  startWith,
  switchMap,
} from 'rxjs';

import { Player } from '../../core/api/models';
import { PlayersApi } from '../../core/api/players-api';
import { highlight } from '../../core/players/highlight';
import { readableTextOn, teamColors } from '../../core/teams/team-colors';

interface SearchState {
  status: 'idle' | 'loading' | 'done' | 'error';
  players: Player[];
}

const IDLE: SearchState = { status: 'idle', players: [] };
export const MIN_QUERY_LENGTH = 2;
export const DEBOUNCE_MS = 200;

@Component({
  selector: 'cv-player-search',
  templateUrl: './player-search.html',
  styleUrl: './player-search.css',
  host: { class: 'block' },
})
export class PlayerSearch {
  readonly placeholder = input('Search players, like "jokic" or "lebron"');
  readonly size = input<'md' | 'lg'>('md');

  private readonly api = inject(PlayersApi);
  private readonly router = inject(Router);

  protected readonly query = signal('');
  protected readonly focused = signal(false);

  private readonly state$: Observable<SearchState> = toObservable(this.query).pipe(
    map((q) => q.trim()),
    debounceTime(DEBOUNCE_MS),

    distinctUntilChanged(),
    switchMap((q) =>
      q.length < MIN_QUERY_LENGTH
        ? of(IDLE)
        : this.api.search(q).pipe(
            map((page) => ({ status: 'done', players: page.content })),
            startWith<SearchState>({ status: 'loading', players: [] }),
            catchError(() => of<SearchState>({ status: 'error', players: [] })),
          ),
    ),
  );
  protected readonly state = toSignal(this.state$, { initialValue: IDLE });
  protected readonly activeIndex = linkedSignal({ source: this.state, computation: () => 0 });

  protected readonly showPanel = computed(
    () =>
      this.focused() &&
      this.query().trim().length >= MIN_QUERY_LENGTH &&
      this.state().status !== 'idle',
  );
  protected readonly activeOptionId = computed(() => {
    const player = this.state().players[this.activeIndex()];
    return this.showPanel() && player ? `player-option-${player.id}` : null;
  });
  protected readonly highlight = highlight;
  protected onKeydown(event: KeyboardEvent): void {
    const players = this.state().players;
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault(); // don't move the text cursor
        this.activeIndex.update((i) => Math.min(players.length - 1, i + 1));
        break;
      case 'ArrowUp':
        event.preventDefault();
        this.activeIndex.update((i) => Math.max(0, i - 1));
        break;
      case 'Enter': {
        const player = players[this.activeIndex()];
        if (player) {
          this.choose(player);
        }
        break;
      }
      case 'Escape':
        this.query.set('');
        break;
    }
  }

  protected choose(player: Player): void {
    this.query.set('');
    this.router.navigate(['/players', player.id]);
  }
  protected fullName(player: Player): string {
    return `${player.firstName} ${player.lastName}`;
  }
  protected badgeStyle(player: Player): Record<string, string> {
    const colors = teamColors(player.team?.abbreviation ?? '');
    return { background: colors.primary, color: readableTextOn(colors.primary) };
  }
}
