import { Routes } from '@angular/router';

export const CMS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../../../shared/components/route-placeholder/route-placeholder.component').then(
        (module) => module.RoutePlaceholderComponent,
      ),
    data: { title: 'Content Management', section: 'Admin portal' },
  },
];
