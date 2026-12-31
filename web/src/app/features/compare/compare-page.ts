import { Component, computed, inject, input } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { PlayerMatch } from '../../core/api/models';
import { compareRows } from '../../core/compare/compare';
import { PLAYER_STATS, parseId } from '../../core/compare/player-stats';
import { gameSides } from '../../core/games/game-detail';
import { DEFAULT_SEASON, parseSeason } from '../../core/season';
import { CompareRows } from './compare-rows';
import { CompareSlot } from './compare-slot';
import { playerSide } from './player-side';

@Component({
  selector: 'cv-compare-page',
  imports: [CompareRows, CompareSlot],
  templateUrl: './compare-page.html',
  styleUrl: './compare-page.css',
})
export class ComparePage {
  readonly p1 = input<number | null, string | undefined>(null, { transform: parseId });
  readonly s1 = input(DEFAULT_SEASON, { transform: parseSeason });
  readonly p2 = input<number | null, string | undefined>(null, { transform: parseId });
  readonly s2 = input(DEFAULT_SEASON, { transform: parseSeason });

  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly a = playerSide(this.p1, this.s1);
  protected readonly b = playerSide(this.p2, this.s2);

  protected readonly ready = computed(() => this.p1() !== null && this.p2() !== null);
  protected readonly rows = computed(() => compareRows(PLAYER_STATS, this.a.line(), this.b.line()));
  protected readonly colors = computed(() => {
    const sides = gameSides(this.a.team() ?? '', this.b.team() ?? '');
    return { a: sides.home.color, b: sides.away.color };
  });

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

  protected swap(): void {
    const query = this.route.snapshot.queryParamMap;
    this.go({
      p1: query.get('p2'),
      s1: query.get('s2'),
      p2: query.get('p1'),
      s2: query.get('s1'),
    });
  }

  private go(changes: Record<string, string | number | null>): void {
    void this.router.navigate([], { queryParams: changes, queryParamsHandling: 'merge' });
  }
}
