import { Injectable, Signal, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { DEFAULT_SEASON } from '../season';
import { Game, Player, Team, TeamPlayerStats, TeamRanking, TeamRating } from './models';

@Injectable({ providedIn: 'root' })
export class TeamsApi {
  private readonly base = '/api/v1/teams';

  list() {
    return httpResource<Team[]>(() => this.base);
  }

  get(id: Signal<number>) {
    return httpResource<Team>(() => `${this.base}/${id()}`);
  }

  roster(id: Signal<number>, season: Signal<number>) {
    return httpResource<Player[]>(() => ({
      url: `${this.base}/${id()}/roster`,
      params: { season: season() },
    }));
  }
  games(id: Signal<number | null>, season: Signal<number>) {
    return httpResource<Game[]>(() => {
      const team = id();
      return team === null
        ? undefined
        : { url: `${this.base}/${team}/games`, params: { season: season() } };
    });
  }

  ratings(season: Signal<number> = signal(DEFAULT_SEASON)) {
    return httpResource<TeamRating[]>(() => ({
      url: `${this.base}/ratings`,
      params: { season: season() },
    }));
  }

  rankings(season: Signal<number>) {
    return httpResource<TeamRanking[]>(() => ({
      url: `${this.base}/rankings`,
      params: { season: season() },
    }));
  }

  playerStats(id: Signal<number>, season: Signal<number>) {
    return httpResource<TeamPlayerStats[]>(() => ({
      url: `${this.base}/${id()}/player-stats`,
      params: { season: season() },
    }));
  }
}
