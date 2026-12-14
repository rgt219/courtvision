import { Injectable, Signal, signal } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { DEFAULT_SEASON } from '../season';
import { ImpactMetric, LeaderBoardRow, LeaderRow, Page, PlayerImpact } from './models';
import { TableQuery } from '../leaders/leaders';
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

  impactLeaders(
    metric: Signal<ImpactMetric>,
    limit = 5,
    season: Signal<number> = signal(DEFAULT_SEASON),
  ) {
    return httpResource<PlayerImpact[]>(() => ({
      url: `${this.base}/impact/leaders`,
      params: { metric: metric(), season: season(), limit },
    }));
  }

  leaderTable(query: Signal<TableQuery>, season: Signal<number> = signal(DEFAULT_SEASON)) {
    return httpResource<Page<LeaderBoardRow>>(() => {
      const q = query();
      return {
        url: `${this.base}/leaders/table`,
        params: {
          season: season(),
          sort: q.sort,
          dir: q.dir.toUpperCase(),
          page: q.page - 1,
          size: q.size,
          ...(q.position ? { position: q.position } : {}),
        },
      };
    });
  }
}
