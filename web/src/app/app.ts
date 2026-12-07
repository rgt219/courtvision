import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
interface NavLink {
  label: string;
  path: string;
  ready: boolean;
}
@Component({
  selector: 'cv-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly links: NavLink[] = [
    { label: 'Teams', path: '/teams', ready: true },
    { label: 'Players', path: '/players', ready: false },
    { label: 'Games', path: '/games', ready: false },
    { label: 'Leaders', path: '/leaders', ready: false },
  ];
}
