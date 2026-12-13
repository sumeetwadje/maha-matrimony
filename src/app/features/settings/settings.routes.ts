import { Routes } from '@angular/router';

export const SETTINGS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../matches/member-page.component').then(
        (module) => module.MemberPageComponent,
      ),
    data: { page: 'settings' },
  },
];
