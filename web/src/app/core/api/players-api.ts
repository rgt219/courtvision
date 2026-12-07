import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { DEFAULT_SEASON } from '../season';
import { Page, Player } from './models';

@Injectable({ providedIn: 'root' })
export class PlayersApi {
  private readonly http = inject(HttpClient);
  private readonly base = '/api/v1/players';

  search(query: string, limit = 8): Observable<Page<Player>> {
    return this.http.get<Page<Player>>(this.base, {
      params: { search: query, season: DEFAULT_SEASON, size: limit },
    });
  }
}
