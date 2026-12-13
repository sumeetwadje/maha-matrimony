import { Routes } from '@angular/router';

export const MESSAGING_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../matches/member-page.component').then(
        (module) => module.MemberPageComponent,
      ),
    data: { page: 'messaging' },
  },
];

export const NOTIFICATIONS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../matches/member-page.component').then(
        (module) => module.MemberPageComponent,
      ),
    data: { page: 'notifications' },
  },
];
