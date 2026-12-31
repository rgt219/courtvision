import { Component, computed, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Team } from '../../core/api/models';
import { seasonLabel, seasonQuery } from '../../core/season';
import { readableTextOn } from '../../core/teams/team-colors';
import { SeasonPicker } from '../../shared/ui/season-picker';
import { TeamSide } from './team-side';

@Component({
  selector: 'cv-compare-team-slot',
  imports: [RouterLink, SeasonPicker],
  template: `
    @if (side().id() !== null) {
      <div class="band" [style.background]="color()"></div>
    }
    <label class="pick">
      <span class="sr-only">{{ title() }}</span>
      <select (change)="choose($event)">
        <option value="" [selected]="side().id() === null">{{ title() }}: pick a team</option>
        @for (team of sortedTeams(); track team.id) {
          <option [value]="team.id" [selected]="team.id === side().id()">
            {{ team.fullName }}
          </option>
        }
      </select>
    </label>
    @if (side().id() !== null) {
      <div class="top">
        @if (side().abbreviation(); as abbreviation) {
          <span class="badge" [style.background]="color()" [style.color]="textOn()">{{
            abbreviation
          }}</span>
        }
        @if (side().line(); as line) {
          <span class="record">{{ line.wins }}-{{ line.losses }}</span>
        }
      </div>
      <a
        class="name font-display"
        [routerLink]="['/teams', side().id()]"
        [queryParams]="seasonQuery(side().season())"
      >
        {{ side().name() || 'Loading…' }}
      </a>
      <cv-season-picker class="picker" [season]="side().season()" [param]="param()" />
      @if (side().noGames()) {
        <p class="note">No regular-season games in {{ seasonLabel(side().season()) }}.</p>
      } @else if (side().failed()) {
        <p class="note">Couldn't load that season.</p>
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
    select {
      width: 100%;
      padding: 0.55rem 0.9rem;
      border-radius: 9999px;
      background: var(--color-ink-700);
      color: var(--color-chalk);
      font-weight: 600;
      box-shadow: inset 0 0 0 1px rgb(255 255 255 / 0.08);
    }
    .top {
      display: flex;
      align-items: center;
      gap: 0.6rem;
    }
    .badge {
      padding: 0.1rem 0.5rem;
      border-radius: 0.4rem;
      font-size: 0.72rem;
      font-weight: 700;
    }
    .record {
      color: var(--color-mist);
      font-size: 0.85rem;
      font-weight: 600;
      font-variant-numeric: tabular-nums;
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
export class CompareTeamSlot {
  readonly side = input.required<TeamSide>();
  readonly teams = input<readonly Team[]>([]);
  readonly param = input.required<string>();
  readonly title = input('Team');
  readonly color = input('#64748b');
  readonly picked = output<number | null>();

  protected readonly sortedTeams = computed(() =>
    [...this.teams()].sort((a, b) => a.fullName.localeCompare(b.fullName)),
  );
  protected readonly textOn = computed(() => readableTextOn(this.color()));
  protected readonly seasonLabel = seasonLabel;
  protected readonly seasonQuery = seasonQuery;

  protected choose(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.picked.emit(value === '' ? null : Number(value));
  }
}
