import { Routes } from '@angular/router';

export const CMS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../admin-panel.component').then(
        (module) => module.AdminPanelComponent,
      ),
    data: {
      title: 'Content Management',
      description: 'Manage public website content and publication status.',
      page: 'cms',
    },
  },
];
