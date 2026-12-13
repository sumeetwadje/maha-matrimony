import { Routes } from '@angular/router';

export const USERS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../admin-panel.component').then(
        (module) => module.AdminPanelComponent,
      ),
    data: {
      title: 'User Management',
      description: 'Search members, review account roles and manage account access.',
      page: 'users',
    },
  },
];
