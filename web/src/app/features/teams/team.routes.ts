import { Routes } from '@angular/router';
export const TEAM_TABS: Routes = [
  {
    path: '',
    loadComponent: () => import('./tabs/overview-tab').then((m) => m.OverviewTab),
  },
  {
    path: 'schedule',
    loadComponent: () => import('./tabs/schedule-tab').then((m) => m.ScheduleTab),
  },
  {
    path: 'roster',
    loadComponent: () => import('./tabs/roster-tab').then((m) => m.RosterTab),
  },
  {
    path: 'stats',
    loadComponent: () => import('./tabs/stats-tab').then((m) => m.StatsTab),
  },
];

export const TEAM_TAB_LINKS = [
  {
    label: 'Overview',
    path: '.',
  },
  {
    label: 'Schedule',
    path: 'schedule',
  },
  {
    label: 'Roster',
    path: 'roster',
  },
  {
    label: 'Stats',
    path: 'stats',
  },
] as const;
