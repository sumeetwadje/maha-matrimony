import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadChildren: () =>
      import('./layout/public-layout/public-layout.routes').then(
        (module) => module.PUBLIC_LAYOUT_ROUTES,
      ),
  },
  {
    path: 'auth',
    loadChildren: () =>
      import('./features/auth/auth.routes').then(
        (module) => module.AUTH_ROUTES,
      ),
  },
  {
    path: 'onboarding',
    loadComponent: () =>
      import('./features/onboarding/onboarding.component').then(
        (module) => module.OnboardingComponent,
      ),
  },
  {
    path: 'member',
    loadChildren: () =>
      import('./layout/member-layout/member-layout.routes').then(
        (module) => module.MEMBER_LAYOUT_ROUTES,
      ),
  },
  {
    path: 'admin',
    loadChildren: () =>
      import('./layout/admin-layout/admin-layout.routes').then(
        (module) => module.ADMIN_LAYOUT_ROUTES,
      ),
  },
  {
    path: '**',
    loadComponent: () =>
      import('./shared/components/route-placeholder/route-placeholder.component').then(
        (module) => module.RoutePlaceholderComponent,
      ),
    data: { title: 'Page Not Found', section: '404' },
  },
];
