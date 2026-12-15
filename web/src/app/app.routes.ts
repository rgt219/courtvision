import { Routes } from '@angular/router';
export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: "CourtVision · Tonight's NBA games, leaders and players",
    loadComponent: () => import('./features/home/home-page').then((m) => m.HomePage),
  },
  {
    path: 'teams',
    title: 'Teams · CourtVision',
    loadComponent: () => import('./features/teams/teams-page').then((m) => m.TeamsPage),
  },
  {
    path: 'teams/:id',
    title: 'Teams · CourtVision',
    loadComponent: () => import('./features/teams/team-page').then((m) => m.TeamPage),
    loadChildren: () => import('./features/teams/team.routes').then((m) => m.TEAM_TABS),
  },
  {
    path: 'players',
    title: 'Players · CourtVision',
    loadComponent: () => import('./features/players/players-page').then((m) => m.PlayersPage),
  },
  {
    path: 'players/:id',
    title: 'Player · CourtVision',
    loadComponent: () => import('./features/players/player-page').then((m) => m.PlayerPage),
  },
  {
    path: 'games',
    title: 'Games · CourtVision',
    loadComponent: () => import('./features/games/scoreboard-page').then((m) => m.ScoreboardPage),
  },
  {
    path: 'games/:id',
    title: 'Box Scores · CourtVision',
    loadComponent: () => import('./features/games/box-score-page').then((m) => m.BoxScorePage),
  },
  {
    path: 'leaders',
    title: 'Leaders · CourtVision',
    loadComponent: () => import('./features/leaders/leaders-page').then((m) => m.LeadersPage),
  },
  {
    path: 'leaders/table',
    title: 'Leaders · CourtVision',
    loadComponent: () =>
      import('./features/leaders/leader-table-page').then((m) => m.LeaderTablePage),
  },

  {
    path: '**',
    title: 'Not found · CourtVision',
    loadComponent: () => import('./features/not-found/not-found-page').then((m) => m.NotFoundPage),
  },
];
