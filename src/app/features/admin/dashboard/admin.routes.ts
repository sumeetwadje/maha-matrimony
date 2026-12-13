import { Routes } from '@angular/router';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full',
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('../../../shared/components/route-placeholder/route-placeholder.component').then(
        (module) => module.RoutePlaceholderComponent,
      ),
    data: { title: 'Admin Dashboard', section: 'Admin portal' },
  },
  {
    path: 'users',
    loadChildren: () =>
      import('../users/users.routes').then(
        (module) => module.USERS_ROUTES,
      ),
  },
  {
    path: 'verification',
    loadChildren: () =>
      import('../verification/verification.routes').then(
        (module) => module.VERIFICATION_ROUTES,
      ),
  },
  {
    path: 'communities',
    loadChildren: () =>
      import('../communities/communities.routes').then(
        (module) => module.COMMUNITIES_ROUTES,
      ),
  },
  {
    path: 'payments',
    loadChildren: () =>
      import('../payments/payments.routes').then(
        (module) => module.PAYMENTS_ROUTES,
      ),
  },
  {
    path: 'cms',
    loadChildren: () =>
      import('../cms/cms.routes').then(
        (module) => module.CMS_ROUTES,
      ),
  },
  {
    path: 'reports',
    loadComponent: () =>
      import('../../../shared/components/route-placeholder/route-placeholder.component').then(
        (module) => module.RoutePlaceholderComponent,
      ),
    data: { title: 'Reports and Abuse', section: 'Admin portal' },
  },
  {
    path: 'audit-logs',
    loadComponent: () =>
      import('../../../shared/components/route-placeholder/route-placeholder.component').then(
        (module) => module.RoutePlaceholderComponent,
      ),
    data: { title: 'Audit Logs', section: 'Admin portal' },
  },
];
