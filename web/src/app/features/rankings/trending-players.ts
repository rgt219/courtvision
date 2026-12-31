import { Component, computed, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { PlayersApi } from '../../core/api/players-api';
import { formatStat } from '../../core/leaders/leaders';
import { signedJump, splitTrends, weekLabel } from '../../core/players/trending';
import { DEFAULT_SEASON, seasonQuery } from '../../core/season';
import { readableTextOn, teamColors } from '../../core/teams/team-colors';
import { SectionError } from '../../shared/ui/section-error';

const LIST_SIZE = 5;
const RISE = 'M4 16l6-6 4 4 6-6M14 8h6v6';
const FALL = 'M4 8l6 6 4-4 6 6M14 16h6v-6';

@Component({
  selector: 'cv-trending-players',
  imports: [RouterLink, SectionError],
  templateUrl: './trending-players.html',
  styleUrl: './trending-players.css',
})
export class TrendingPlayers {
  readonly season = input(DEFAULT_SEASON);
  private readonly api = inject(PlayersApi);

  protected readonly trending = this.api.trending(this.season);
  protected readonly columns = computed(() => {
    if (!this.trending.hasValue()) {
      return null;
    }
    const { heatingUp, coolingOff } = splitTrends(this.trending.value().players, LIST_SIZE);
    return [
      { title: 'Heating up', up: true, icon: RISE, players: heatingUp },
      { title: 'Cooling off', up: false, icon: FALL, players: coolingOff },
    ];
  });
  protected readonly anyone = computed(() =>
    (this.columns() ?? []).some((column) => column.players.length > 0),
  );
  protected readonly week = computed(() =>
    this.trending.hasValue() ? weekLabel(this.trending.value().from, this.trending.value().to) : '',
  );
  protected readonly seasonQuery = computed(() => seasonQuery(this.season()));
  protected readonly signedJump = signedJump;
  protected readonly gameScoreHelp =
    'One number for a game: points, rebounds, assists, steals and blocks, less ' +
    'missed shots, turnovers and fouls. About 10 is an average game; 30 is a great one.';

  protected format(value: number | null): string {
    return formatStat(value, 1);
  }

  protected badge(team: string): Record<string, string> {
    const color = teamColors(team).primary;
    return { background: color, color: readableTextOn(color) };
  }
}
