import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Game } from '../../core/api/models';
import {
  closeness,
  gameLabel,
  gameState,
  homeShare,
  tipLabel,
  winnerSide,
} from '../../core/games/scoreboard';
import { readableTextOn, teamColors } from '../../core/teams/team-colors';
/** One game on the scoreboard, styled like a TV score bug. The whole card links to the box
score. */
@Component({
  selector: 'cv-score-bug',
  imports: [RouterLink],
  templateUrl: './score-bug.html',
  styleUrl: './score-bug.css',
})
export class ScoreBug {
  readonly game = input.required<Game>();
  protected readonly state = computed(() => gameState(this.game()));
  protected readonly winner = computed(() => winnerSide(this.game()));
  protected readonly tag = computed(() => closeness(this.game()));
  protected readonly share = computed(() => homeShare(this.game()));
  protected readonly tip = computed(() => tipLabel(this.game().status));
  protected readonly label = computed(() => gameLabel(this.game()));
  /** Visitor first, like every scoreboard: the away team is listed on top. */
  protected readonly sides = computed(() => {
    const g = this.game();
    return [
      {
        key: 'visitor',
        team: g.visitorTeam,
        score: g.visitorTeamScore,
        colors: teamColors(g.visitorTeam.abbreviation),
      },
      {
        key: 'home',
        team: g.homeTeam,
        score: g.homeTeamScore,
        colors: teamColors(g.homeTeam.abbreviation),
      },
    ] as const;
  });
  protected readonly textOn = readableTextOn;
}
