import { Routes } from '@angular/router';

export const VERIFICATION_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../admin-panel.component').then(
        (module) => module.AdminPanelComponent,
      ),
    data: {
      title: 'Profile Verification',
      description: 'Review submitted profiles and approve or reject verification requests.',
      page: 'verification',
    },
  },
];
