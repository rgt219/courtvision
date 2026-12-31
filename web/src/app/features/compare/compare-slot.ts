import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PlayerMatch } from '../../core/api/models';
import { seasonLabel, seasonQuery } from '../../core/season';
import { readableTextOn } from '../../core/teams/team-colors';
import { PlayerSearch } from '../../shared/search/player-search';
import { SeasonPicker } from '../../shared/ui/season-picker';
import { PlayerSide } from './player-side';

@Component({
  selector: 'cv-compare-slot',
  imports: [RouterLink, PlayerSearch, SeasonPicker],
  template: `
    @if (side().id() === null) {
      <p class="empty-title">{{ title() }}</p>
      <cv-player-search pickOnly placeholder="Search a player" (picked)="picked.emit($event)" />
    } @else {
      <div class="band" [style.background]="color()"></div>
      <div class="top">
        @if (side().team(); as team) {
          <span class="badge" [style.background]="color()" [style.color]="textOn()">{{
            team
          }}</span>
        }
        <button type="button" class="change" (click)="cleared.emit()">Change</button>
      </div>
      <a
        class="name font-display"
        [routerLink]="['/players', side().id()]"
        [queryParams]="seasonQuery(side().season())"
      >
        {{ side().name() || 'Loading…' }}
      </a>
      <cv-season-picker
        class="picker"
        [season]="side().season()"
        [seasons]="side().seasons()"
        [param]="param()"
      />
      @if (side().noGames()) {
        <p class="note">No regular-season games in {{ seasonLabel(side().season()) }}.</p>
      } @else if (side().failed()) {
        <p class="note">Couldn't load his numbers.</p>
      }
    }
  `,
  styles: `
    :host {
      position: relative;
      display: grid;
      align-content: start;
      gap: 0.6rem;
      min-height: 9.5rem;
      padding: 1.25rem;
      overflow: hidden;
      border-radius: 1.5rem;
      background: linear-gradient(160deg, var(--color-ink-800), var(--color-ink-900));
      box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.06);
    }
    .band {
      position: absolute;
      inset: 0 0 auto;
      height: 4px;
    }
    .empty-title {
      color: var(--color-mist);
      font-size: 0.8rem;
      font-weight: 700;
      letter-spacing: 0.12em;
      text-transform: uppercase;
    }
    .top {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }
    .badge {
      padding: 0.1rem 0.5rem;
      border-radius: 0.4rem;
      font-size: 0.72rem;
      font-weight: 700;
    }
    .change {
      margin-left: auto;
      color: var(--color-mist);
      font-size: 0.78rem;
      font-weight: 600;
      cursor: pointer;
    }
    .change:hover {
      color: var(--color-chalk);
    }
    .name {
      overflow: hidden;
      font-size: 1.6rem;
      font-weight: 700;
      line-height: 1.1;
      white-space: nowrap;
      text-overflow: ellipsis;
      transition: color 150ms;
    }
    .name:hover {
      color: var(--color-ball-300);
    }
    .note {
      color: var(--color-mist);
      font-size: 0.8rem;
    }
  `,
})
export class CompareSlot {
  readonly side = input.required<PlayerSide>();
  readonly param = input.required<string>();
  readonly title = input('Player');
  readonly color = input('#64748b');
  readonly picked = output<PlayerMatch>();
  readonly cleared = output<void>();

  protected readonly textOn = computed(() => readableTextOn(this.color()));
  protected readonly seasonLabel = seasonLabel;
  protected readonly seasonQuery = seasonQuery;
}
