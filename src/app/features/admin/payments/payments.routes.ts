import { Routes } from '@angular/router';

export const PAYMENTS_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../admin-panel.component').then(
        (module) => module.AdminPanelComponent,
      ),
    data: {
      title: 'Payments',
      description: 'Review membership payments, plans and refund statuses.',
      page: 'payments',
    },
  },
];
