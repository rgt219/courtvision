import { Injectable } from '@angular/core';
import { httpResource } from '@angular/common/http';
import { Home } from './models';
@Injectable({ providedIn: 'root' })
export class HomeApi {
  home() {
    return httpResource<Home>(() => '/api/v1/home');
  }
}
