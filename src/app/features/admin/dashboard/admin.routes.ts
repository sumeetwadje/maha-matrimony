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
      import('../admin-panel.component').then(
        (module) => module.AdminPanelComponent,
      ),
    data: {
      title: 'Admin Dashboard',
      description: 'Monitor platform activity, verification requests and recent admin actions.',
      page: 'dashboard',
    },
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
      import('../admin-panel.component').then(
        (module) => module.AdminPanelComponent,
      ),
    data: {
      title: 'Reports and Abuse',
      description: 'Review member reports and resolve abuse cases.',
      page: 'reports',
    },
  },
  {
    path: 'audit-logs',
    loadComponent: () =>
      import('../admin-panel.component').then(
        (module) => module.AdminPanelComponent,
      ),
    data: {
      title: 'Audit Logs',
      description: 'Track administrative actions across the platform.',
      page: 'audit-logs',
    },
  },
];
