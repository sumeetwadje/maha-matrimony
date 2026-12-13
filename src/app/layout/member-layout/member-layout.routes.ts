import { Routes } from '@angular/router';

import { authGuard } from '../../core/guards/auth.guard';
import { MEMBER_ROUTES } from '../../features/dashboard/dashboard.routes';
import { MemberLayoutComponent } from './member-layout.component';

export const MEMBER_LAYOUT_ROUTES: Routes = [
  {
    path: '',
    component: MemberLayoutComponent,
    canActivate: [authGuard],
    children: MEMBER_ROUTES,
  },
];
