import { Component, computed, input, linkedSignal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Home, HomeGame } from '../../core/api/models';
import { gameState, winnerSide } from '../../core/games/scoreboard';
import { NightKey, cardStatus, firstTab, nightTabs, recordLabel } from '../../core/home/home';
import { teamColors } from '../../core/teams/team-colors';
@Component({
  selector: 'cv-game-strip',
  imports: [RouterLink],
  templateUrl: './game-strip.html',
  styleUrl: './game-strip.css',
})
export class GameStrip {
  readonly home = input.required<Home>();
  protected readonly tabs = computed(() => nightTabs(this.home()));
  /** Starts on firstTab, the user can change it, and it resets if new data arrives. */
  protected readonly picked = linkedSignal<NightKey>(() => firstTab(this.home()));
  protected readonly tab = computed(
    () => this.tabs().find((t) => t.key === this.picked()) ?? this.tabs()[0],
  );
  protected readonly status = cardStatus;
  protected readonly record = recordLabel;
  protected color(abbreviation: string): string {
    return teamColors(abbreviation).primary;
  }
  /** Finished and live games open their box score; upcoming ones open that day's scoreboard. */
  protected link(item: HomeGame): (string | number)[] {
    return gameState(item.game) === 'scheduled' ? ['/games'] : ['/games', item.game.id];
  }
  protected started(item: HomeGame): boolean {
    return gameState(item.game) !== 'scheduled';
  }
  protected lost(item: HomeGame, side: 'home' | 'visitor'): boolean {
    const winner = winnerSide(item.game);
    return winner !== null && winner !== side;
  }
}
