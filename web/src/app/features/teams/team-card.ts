import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Team } from '../../core/api/models';
import { readableTextOn, teamColors } from '../../core/teams/team-colors';
@Component({
  selector: 'cv-team-card',
  imports: [RouterLink],
  templateUrl: './team-card.html',
  styleUrl: './team-card.css',
  host: { class: 'block' },
})
export class TeamCard {
  readonly team = input.required<Team>();
  protected readonly colors = computed(() => teamColors(this.team().abbreviation));
  protected readonly monogramText = computed(() => readableTextOn(this.colors().primary));
  /** Moves the card's spotlight to follow the pointer. Writes CSS variables, so no re-render is
needed. */
  protected spotlight(event: PointerEvent): void {
    const card = event.currentTarget as HTMLElement;
    const box = card.getBoundingClientRect();
    card.style.setProperty('--x', `${event.clientX - box.left}px`);
    card.style.setProperty('--y', `${event.clientY - box.top}px`);
  }
}
