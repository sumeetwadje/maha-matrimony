import { Routes } from '@angular/router';

import { ADMIN_ROUTES } from '../../features/admin/dashboard/admin.routes';
import { adminGuard } from '../../core/guards/admin.guard';
import { AdminLayoutComponent } from './admin-layout.component';

export const ADMIN_LAYOUT_ROUTES: Routes = [
  {
    path: '',
    component: AdminLayoutComponent,
    canActivate: [adminGuard],
    children: ADMIN_ROUTES,
  },
];
