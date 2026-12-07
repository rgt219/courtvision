import { Injectable } from '@angular/core';
import { httpResource } from '@angular/common/http';

import { Team } from './models';

@Injectable({ providedIn: 'root' })
export class TeamsApi {
  private readonly base = '/api/v1/teams';

  list() {
    return httpResource<Team[]>(() => this.base);
  }
}
