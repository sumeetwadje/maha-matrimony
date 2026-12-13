import { Routes } from '@angular/router';

export const VERIFICATION_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../../../shared/components/route-placeholder/route-placeholder.component').then(
        (module) => module.RoutePlaceholderComponent,
      ),
    data: { title: 'Profile Verification', section: 'Admin portal' },
  },
];
