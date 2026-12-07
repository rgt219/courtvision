import { Routes } from '@angular/router';
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'teams' },
  {
    path: 'teams',
    title: 'Teams · CourtVision',
    loadComponent: () => import('./features/teams/teams-page').then((m) => m.TeamsPage),
  },
  {
    path: 'teams/:id',
    title: 'Teams · CourtVision',
    loadComponent: () => import('./features/teams/team-page').then((m) => m.TeamPage),
  },
  {
    path: 'players',
    title: 'Players · CourtVision',
    loadComponent: () => import('./features/players/players-page').then((m) => m.PlayersPage),
  },
  {
    path: '**',
    title: 'Not found · CourtVision',
    loadComponent: () => import('./features/not-found/not-found-page').then((m) => m.NotFoundPage),
  },
];
