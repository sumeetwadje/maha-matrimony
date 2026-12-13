import { Routes } from '@angular/router';

export const COMMUNITIES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../../../shared/components/route-placeholder/route-placeholder.component').then(
        (module) => module.RoutePlaceholderComponent,
      ),
    data: { title: 'Community Management', section: 'Admin portal' },
  },
];
