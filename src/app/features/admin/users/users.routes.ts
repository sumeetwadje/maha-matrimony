import { Routes } from '@angular/router';

export const USERS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../../../shared/components/route-placeholder/route-placeholder.component').then(
        (module) => module.RoutePlaceholderComponent,
      ),
    data: { title: 'User Management', section: 'Admin portal' },
  },
];
