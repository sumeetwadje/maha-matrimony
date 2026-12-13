import { Routes } from '@angular/router';

export const INTERESTS_SENT_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../matches/member-page.component').then(
        (module) => module.MemberPageComponent,
      ),
    data: { page: 'interests-sent' },
  },
];

export const INTERESTS_RECEIVED_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../matches/member-page.component').then(
        (module) => module.MemberPageComponent,
      ),
    data: { page: 'interests-received' },
  },
];
