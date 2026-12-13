import { Routes } from '@angular/router';

export const MEMBERSHIP_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../matches/member-page.component').then(
        (module) => module.MemberPageComponent,
      ),
    data: { page: 'membership' },
  },
];
