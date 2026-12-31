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
    // Today first: games and leaders change daily; players and teams are for digging in
    { label: 'Games', path: '/games', ready: true },
    { label: 'Leaders', path: '/leaders', ready: true },
    { label: 'Rankings', path: '/rankings', ready: true },
    { label: 'Players', path: '/players', ready: true },
    { label: 'Teams', path: '/teams', ready: true },
  ];
}
