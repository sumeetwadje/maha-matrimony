import { Routes } from '@angular/router';

export const PAYMENTS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../../../shared/components/route-placeholder/route-placeholder.component').then(
        (module) => module.RoutePlaceholderComponent,
      ),
    data: { title: 'Payments', section: 'Admin portal' },
  },
];
