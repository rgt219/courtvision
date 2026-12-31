import { httpResource } from '@angular/common/http';
import { Component, computed, inject, input } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PlayerMatch, Team } from '../../core/api/models';
import { compareRows } from '../../core/compare/compare';
import { PLAYER_STATS, parseId } from '../../core/compare/player-stats';
import { TEAM_STATS } from '../../core/compare/team-stats';
import { gameSides } from '../../core/games/game-detail';
import { DEFAULT_SEASON, parseSeason } from '../../core/season';
import { SegmentedControl } from '../../shared/ui/segmented-control';
import { CompareRows } from './compare-rows';
import { CompareSlot } from './compare-slot';
import { CompareTeamSlot } from './compare-team-slot';
import { playerSide } from './player-side';
import { teamSide } from './team-side';

/** The switch's two labels; the address says view=teams for the second */
const VIEWS = ['Players', 'Teams'];

/**
 * Two player-seasons or two team-seasons side by side. The address holds the comparison:
 * /compare?p1=…&s1=…&p2=…&s2=… for players, ?view=teams&t1=…&t2=… (same s1, s2) for teams.
 * Switching views keeps the other view's picks in the address, so switching back restores
 * them. Only the view on screen requests anything.
 */
@Component({
  selector: 'cv-compare-page',
  imports: [CompareRows, CompareSlot, CompareTeamSlot, SegmentedControl],
  templateUrl: './compare-page.html',
  styleUrl: './compare-page.css',
})
export class ComparePage {
  readonly view = input<string | undefined>(undefined);
  readonly p1 = input<number | null, string | undefined>(null, { transform: parseId });
  readonly s1 = input(DEFAULT_SEASON, { transform: parseSeason });
  readonly p2 = input<number | null, string | undefined>(null, { transform: parseId });
  readonly s2 = input(DEFAULT_SEASON, { transform: parseSeason });
  readonly t1 = input<number | null, string | undefined>(null, { transform: parseId });
  readonly t2 = input<number | null, string | undefined>(null, { transform: parseId });

  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly views = VIEWS;
  protected readonly teamView = computed(() => this.view() === 'teams');
  protected readonly viewLabel = computed(() => (this.teamView() ? 'Teams' : 'Players'));

  private readonly player1 = computed(() => (this.teamView() ? null : this.p1()));
  private readonly player2 = computed(() => (this.teamView() ? null : this.p2()));
  private readonly team1 = computed(() => (this.teamView() ? this.t1() : null));
  private readonly team2 = computed(() => (this.teamView() ? this.t2() : null));

  private readonly teamList = httpResource<Team[]>(() =>
    this.teamView() ? '/api/v1/teams' : undefined,
  );
  protected readonly teams = computed(() =>
    this.teamList.hasValue() ? this.teamList.value() : [],
  );

  protected readonly a = playerSide(this.player1, this.s1);
  protected readonly b = playerSide(this.player2, this.s2);
  protected readonly ta = teamSide(this.team1, this.s1, this.teams);
  protected readonly tb = teamSide(this.team2, this.s2, this.teams);

  protected readonly ready = computed(() =>
    this.teamView()
      ? this.t1() !== null && this.t2() !== null
      : this.p1() !== null && this.p2() !== null,
  );
  protected readonly rows = computed(() =>
    this.teamView()
      ? compareRows(TEAM_STATS, this.ta.line(), this.tb.line())
      : compareRows(PLAYER_STATS, this.a.line(), this.b.line()),
  );
  protected readonly names = computed(() =>
    this.teamView()
      ? { a: this.ta.name(), b: this.tb.name() }
      : { a: this.a.name(), b: this.b.name() },
  );
  /** Team colors, with side b's second color when the two would look alike */
  protected readonly colors = computed(() => {
    const [teamA, teamB] = this.teamView()
      ? [this.ta.abbreviation(), this.tb.abbreviation()]
      : [this.a.team(), this.b.team()];
    const sides = gameSides(teamA ?? '', teamB ?? '');
    return { a: sides.home.color, b: sides.away.color };
  });

  protected setView(label: string): void {
    this.go({ view: label === 'Teams' ? 'teams' : null });
  }

  protected pick(slot: 1 | 2, player: PlayerMatch): void {
    const season = player.lastSeason ?? DEFAULT_SEASON;
    this.go({
      [`p${slot}`]: player.id,
      [`s${slot}`]: season === DEFAULT_SEASON ? null : season,
    });
  }

  protected clear(slot: 1 | 2): void {
    this.go({ [`p${slot}`]: null, [`s${slot}`]: null });
  }

  protected pickTeam(slot: 1 | 2, teamId: number | null): void {
    this.go({ [`t${slot}`]: teamId });
  }

  protected swap(): void {
    const query = this.route.snapshot.queryParamMap;
    const id = this.teamView() ? 't' : 'p';
    this.go({
      [`${id}1`]: query.get(`${id}2`),
      s1: query.get('s2'),
      [`${id}2`]: query.get(`${id}1`),
      s2: query.get('s1'),
    });
  }

  private go(changes: Record<string, string | number | null>): void {
    void this.router.navigate([], { queryParams: changes, queryParamsHandling: 'merge' });
  }
}
