import { Routes } from '@angular/router';

import { PUBLIC_ROUTES } from '../../features/public/public.routes';
import { PublicLayoutComponent } from './public-layout.component';

export const PUBLIC_LAYOUT_ROUTES: Routes = [
  {
    path: '',
    component: PublicLayoutComponent,
    children: PUBLIC_ROUTES,
  },
];
