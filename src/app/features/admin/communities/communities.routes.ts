import { Routes } from '@angular/router';

export const COMMUNITIES_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../admin-panel.component').then(
        (module) => module.AdminPanelComponent,
      ),
    data: {
      title: 'Community Management',
      description: 'Manage visible communities and their member counts.',
      page: 'communities',
    },
  },
];
