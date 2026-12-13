import { Routes } from '@angular/router';

import { ADMIN_ROUTES } from '../../features/admin/dashboard/admin.routes';
import { AdminLayoutComponent } from './admin-layout.component';

export const ADMIN_LAYOUT_ROUTES: Routes = [
  {
    path: '',
    component: AdminLayoutComponent,
    children: ADMIN_ROUTES,
  },
];
