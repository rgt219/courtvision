import { Injectable, Signal, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { DEFAULT_SEASON } from '../season';
import { LeaderRow } from './models';
export type LeaderStat = 'PTS' | 'REB' | 'AST' | 'STL' | 'BLK' | 'TS';

@Injectable({ providedIn: 'root' })
export class StatsApi {
  private readonly base = '/api/v1';

  leaders(stat: Signal<LeaderStat>, limit = 8, season: Signal<number> = signal(DEFAULT_SEASON)) {
    return httpResource<LeaderRow[]>(() => ({
      url: `${this.base}/leaders`,
      params: { stat: stat(), season: season(), limit },
    }));
  }
}
