import { Routes } from '@angular/router';

export const MEMBER_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./dashboard.component').then(
        (module) => module.DashboardComponent,
      ),
  },
  {
    path: 'search',
    loadComponent: () =>
      import('../search/search-results.component').then(
        (module) => module.SearchResultsComponent,
      ),
  },
  {
    path: 'recommended-matches',
    loadChildren: () =>
      import('../matches/matches.routes').then(
        (module) => module.RECOMMENDED_MATCHES_ROUTES,
      ),
  },
  {
    path: 'profiles/:profileId',
    loadComponent: () =>
      import('../profiles/profile-details.component').then(
        (module) => module.ProfileDetailsComponent,
      ),
  },
  {
    path: 'shortlisted',
    loadChildren: () =>
      import('../matches/matches.routes').then(
        (module) => module.SHORTLISTED_ROUTES,
      ),
  },
  {
    path: 'interests/sent',
    loadChildren: () =>
      import('../interests/interests.routes').then(
        (module) => module.INTERESTS_SENT_ROUTES,
      ),
  },
  {
    path: 'interests/received',
    loadChildren: () =>
      import('../interests/interests.routes').then(
        (module) => module.INTERESTS_RECEIVED_ROUTES,
      ),
  },
  {
    path: 'messaging',
    loadChildren: () =>
      import('../messaging/messaging.routes').then(
        (module) => module.MESSAGING_ROUTES,
      ),
  },
  {
    path: 'notifications',
    loadChildren: () =>
      import('../messaging/messaging.routes').then(
        (module) => module.NOTIFICATIONS_ROUTES,
      ),
  },
  {
    path: 'membership',
    loadChildren: () =>
      import('../membership/membership.routes').then(
        (module) => module.MEMBERSHIP_ROUTES,
      ),
  },
  {
    path: 'settings',
    loadChildren: () =>
      import('../settings/settings.routes').then(
        (module) => module.SETTINGS_ROUTES,
      ),
  },
];
