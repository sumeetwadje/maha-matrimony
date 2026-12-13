import { Routes } from '@angular/router';

export const RECOMMENDED_MATCHES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./member-page.component').then(
        (module) => module.MemberPageComponent,
      ),
    data: { page: 'recommended-matches' },
  },
];

export const SHORTLISTED_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./member-page.component').then(
        (module) => module.MemberPageComponent,
      ),
    data: { page: 'shortlisted' },
  },
];
