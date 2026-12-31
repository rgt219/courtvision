import { HttpClient, httpResource } from '@angular/common/http';
import { Injectable, Signal, inject, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { DEFAULT_SEASON } from '../season';
import {
  Career,
  GameLogLine,
  HeadToHead,
  Page,
  Player,
  PlayerAdvanced,
  PlayerImpact,
  SeasonAverages,
  PlayerMatch,
  Similarity,
  SplitLine,
  Trending,
} from './models';

@Injectable({ providedIn: 'root' })
export class PlayersApi {
  private readonly http = inject(HttpClient);
  private readonly base = '/api/v1/players';

  find(text: string, limit = 8): Observable<PlayerMatch[]> {
    return this.http.get<PlayerMatch[]>(`${this.base}/find`, { params: { q: text, limit } });
  }

  search(query: string, limit = 8): Observable<Page<Player>> {
    return this.http.get<Page<Player>>(this.base, {
      params: { search: query, season: DEFAULT_SEASON, size: limit },
    });
  }

  trending(season: Signal<number>) {
    return httpResource<Trending>(() => ({
      url: `${this.base}/trending`,
      params: { season: season() },
    }));
  }

  get(id: Signal<number>) {
    return httpResource<Player>(() => `${this.base}/${id()}`);
  }

  seasonAverages(id: Signal<number>, season: Signal<number> = signal(DEFAULT_SEASON)) {
    return httpResource<SeasonAverages>(() => ({
      url: `${this.base}/${id()}/season-averages`,
      params: { season: season() },
    }));
  }

  advanced(id: Signal<number>, season: Signal<number> = signal(DEFAULT_SEASON)) {
    return httpResource<PlayerAdvanced>(() => ({
      url: `${this.base}/${id()}/advanced`,
      params: { season: season() },
    }));
  }
  impact(id: Signal<number>, season: Signal<number> = signal(DEFAULT_SEASON)) {
    return httpResource<PlayerImpact>(() => ({
      url: `${this.base}/${id()}/impact`,
      params: { season: season() },
    }));
  }
  gameLog(id: Signal<number>, season: Signal<number> = signal(DEFAULT_SEASON)) {
    return httpResource<GameLogLine[]>(() => ({
      url: `${this.base}/${id()}/game-log`,
      params: { season: season() },
    }));
  }
  vsTeam(id: Signal<number>, teamId: Signal<number | null>) {
    return httpResource<HeadToHead>(() => {
      const team = teamId();
      return team === null ? undefined : `${this.base}/${id()}/vs/${team}`;
    });
  }
  career(id: Signal<number>) {
    return httpResource<Career>(() => `${this.base}/${id()}/career`);
  }

  splits(id: Signal<number>, season: Signal<number> = signal(DEFAULT_SEASON)) {
    return httpResource<SplitLine[]>(() => ({
      url: `${this.base}/${id()}/splits`,
      params: { season: season() },
    }));
  }

  similar(id: Signal<number>, season: Signal<number> = signal(DEFAULT_SEASON)) {
    return httpResource<Similarity>(() => ({
      url: `${this.base}/${id()}/similar`,
      params: { season: season() },
    }));
  }
}
