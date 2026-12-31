import { httpResource } from '@angular/common/http';
import {
  Component,
  booleanAttribute,
  computed,
  inject,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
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

import { PlayerMatch, Team } from '../../core/api/models';
import { PlayersApi } from '../../core/api/players-api';
import { highlight } from '../../core/players/highlight';
import { readableTextOn, teamColors } from '../../core/teams/team-colors';
import { matchTeam, parseVsQuery, yearsActive } from '../../core/players/search-text';

interface SearchState {
  status: 'idle' | 'loading' | 'done' | 'error';
  players: PlayerMatch[];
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
  readonly pickOnly = input(false, { transform: booleanAttribute });
  readonly picked = output<PlayerMatch>();

  private static boxes = 0;
  protected readonly uid = `player-search-${PlayerSearch.boxes++}`;

  private readonly api = inject(PlayersApi);
  private readonly router = inject(Router);

  protected readonly highlight = highlight;
  protected readonly yearsActive = yearsActive;

  protected readonly query = signal('');
  protected readonly focused = signal(false);

  protected readonly vs = computed(() => parseVsQuery(this.query()));
  protected readonly name = computed(() => this.vs()?.player ?? this.query().trim());
  private readonly wantsTeams = computed(() => this.vs() !== null);
  private readonly teams = httpResource<Team[]>(() =>
    this.wantsTeams() ? '/api/v1/teams' : undefined,
  );
  protected readonly vsTeam = computed(() => {
    const vs = this.vs();
    return vs && this.teams.hasValue() ? matchTeam(this.teams.value(), vs.team) : null;
  });
  protected readonly unknownTeam = computed(
    () => !!this.vs()?.team && this.teams.hasValue() && this.vsTeam() === null,
  );

  private readonly state$: Observable<SearchState> = toObservable(this.name).pipe(
    map((q) => q.trim()),
    debounceTime(DEBOUNCE_MS),

    distinctUntilChanged(),
    switchMap((q) =>
      q.length < MIN_QUERY_LENGTH
        ? of(IDLE)
        : this.api.find(q).pipe(
            map((players) => ({ status: 'done', players })),
            startWith<SearchState>({ status: 'loading', players: [] }),
            catchError(() => of<SearchState>({ status: 'error', players: [] })),
          ),
    ),
  );
  protected readonly state = toSignal(this.state$, { initialValue: IDLE });
  protected readonly activeIndex = linkedSignal({ source: this.state, computation: () => 0 });

  protected readonly showPanel = computed(
    () =>
      this.focused() && this.name().length >= MIN_QUERY_LENGTH && this.state().status !== 'idle',
  );
  protected readonly activeOptionId = computed(() => {
    const player = this.state().players[this.activeIndex()];
    return this.showPanel() && player ? `${this.uid}-option-${player.id}` : null;
  });

  protected onKeydown(event: KeyboardEvent): void {
    const players = this.state().players;
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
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

  protected choose(player: PlayerMatch): void {
    const team = this.vsTeam();
    this.query.set('');
    if (this.pickOnly()) {
      this.picked.emit(player);
      return;
    }
    this.router.navigate(team ? ['/players', player.id, 'vs', team.id] : ['/players', player.id]);
  }

  protected fullName(player: PlayerMatch): string {
    return `${player.firstName} ${player.lastName}`;
  }
  protected badgeStyle(player: PlayerMatch): Record<string, string> {
    const colors = teamColors(player.team ?? '');
    return { background: colors.primary, color: readableTextOn(colors.primary) };
  }
}
