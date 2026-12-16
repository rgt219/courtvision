import { inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { setDefaultSeason } from '../season';

export function loadCurrentSeason(): Promise<void> {
  const http = inject(HttpClient);
  return firstValueFrom(http.get<{ season: number }>('/api/v1/season'))
    .then(({ season }) => setDefaultSeason(season))
    .catch(() => undefined);
}
