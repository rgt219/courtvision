import { Routes } from '@angular/router';
export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: "CourtVision · Tonight's NBA games, leaders and players",
    data: {
      description:
        "Tonight's NBA games, the league leaders and a spotlight on this season's standouts.",
    },

    loadComponent: () => import('./features/home/home-page').then((m) => m.HomePage),
  },
  {
    path: 'teams',
    title: 'Teams · CourtVision',
    data: { description: 'All 30 NBA teams, with ratings, rosters and schedules.' },
    loadComponent: () => import('./features/teams/teams-page').then((m) => m.TeamsPage),
  },
  {
    path: 'teams/:id',
    title: 'Teams · CourtVision',
    data: { description: "An NBA team's roster, schedule, results and ratings this season." },
    loadComponent: () => import('./features/teams/team-page').then((m) => m.TeamPage),
    loadChildren: () => import('./features/teams/team.routes').then((m) => m.TEAM_TABS),
  },
  {
    path: 'players',
    title: 'Players · CourtVision',
    data: {
      description: "Find any NBA player and see this season's averages, shooting and impact.",
    },

    loadComponent: () => import('./features/players/players-page').then((m) => m.PlayersPage),
  },
  {
    path: 'players/:id',
    title: 'Player · CourtVision',
    data: { description: "An NBA player's averages, shooting, impact and every game this season." },

    loadComponent: () => import('./features/players/player-page').then((m) => m.PlayerPage),
  },
  {
    path: 'players/:id/vs/:teamId',
    title: 'Head-to-head · CourtVision',
    data: { description: "An NBA player's regular-season career against one team." },
    loadComponent: () =>
      import('./features/players/head-to-head-page').then((m) => m.HeadToHeadPage),
  },
  {
    path: 'games',
    title: 'Games · CourtVision',
    data: { description: 'Every NBA score by date, with box scores.' },
    loadComponent: () => import('./features/games/scoreboard-page').then((m) => m.ScoreboardPage),
  },
  {
    path: 'games/:id',
    title: 'Box Scores · CourtVision',
    data: { description: 'An NBA box score with four factors and scoring mix.' },
    loadComponent: () => import('./features/games/box-score-page').then((m) => m.BoxScorePage),
  },
  {
    path: 'leaders',
    title: 'Leaders · CourtVision',
    data: {
      description:
        "The NBA's statistical races: points, rebounds, assists, steals, blocks, TS%, PER, BPM and VORP.",
    },
    loadComponent: () => import('./features/leaders/leaders-page').then((m) => m.LeadersPage),
  },
  {
    path: 'leaders/table',
    title: 'Leaders · CourtVision',
    data: { description: 'Every qualified NBA player this season, sortable by any stat.' },
    loadComponent: () =>
      import('./features/leaders/leader-table-page').then((m) => m.LeaderTablePage),
  },
  {
    path: 'rankings',
    title: 'Rankings · CourtVision',
    data: { description: 'Trending NBA players and every team ranked nine ways.' },
    loadComponent: () =>
      import('./features/rankings/rankings-page').then((m) => m.RankingsPage),
  },
  {
    path: 'compare',
    title: 'Compare · CourtVision',
    data: { description: 'Two NBA players or teams, any seasons, side by side.' },
    loadComponent: () =>
      import('./features/compare/compare-page').then((m) => m.ComparePage),
  },
  {
    path: '**',
    title: 'Not found · CourtVision',
    data: { description: "This page doesn't exist." },
    loadComponent: () => import('./features/not-found/not-found-page').then((m) => m.NotFoundPage),
  },
];
