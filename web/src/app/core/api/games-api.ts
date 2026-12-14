import { Injectable, Signal } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { BoxScoreLine, Game, GameDay } from './models';

@Injectable({ providedIn: 'root' })
export class GamesApi {
  private readonly base = '/api/v1/games';

  latestDay(needed: Signal<boolean>) {
    return httpResource<GameDay>(() => (needed() ? `${this.base}/latest-date` : undefined));
  }

  byDate(date: Signal<string | null>) {
    return httpResource<Game[]>(() => {
      const day = date();
      return day ? { url: this.base, params: { date: day } } : undefined;
    });
  }

  get(id: Signal<number>) {
    return httpResource<Game>(() => `${this.base}/${id()}`);
  }

  boxScore(id: Signal<number>) {
    return httpResource<BoxScoreLine[]>(() => `${this.base}/${id()}/boxscore`);
  }
}
