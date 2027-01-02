import { Routes } from '@angular/router';

export const PUBLIC_ROUTES: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('../home/home.component').then(
        (module) => module.HomeComponent,
      ),
  },
  {
    path: 'register',
    loadComponent: () =>
      import('../registration/registration-wizard.component').then(
        (module) => module.RegistrationWizardComponent,
      ),
  },
  {
    path: 'find-bride',
    loadComponent: () =>
      import('../search/search-results.component').then(
        (module) => module.SearchResultsComponent,
      ),
    data: { lookingFor: 'Bride', publicMode: true },
  },
  {
    path: 'find-groom',
    loadComponent: () =>
      import('../search/search-results.component').then(
        (module) => module.SearchResultsComponent,
      ),
    data: { lookingFor: 'Groom', publicMode: true },
  },
  {
    path: 'profile-id-search',
    loadComponent: () =>
      import('../search/profile-id-search.component').then(
        (module) => module.ProfileIdSearchComponent,
      ),
  },
  {
    path: 'profiles/:profileId',
    loadComponent: () =>
      import('../profiles/profile-details.component').then(
        (module) => module.ProfileDetailsComponent,
      ),
    data: { publicMode: true },
  },
  {
    path: 'about',
    loadComponent: () =>
      import('./about.component').then(
        (module) => module.AboutComponent,
      ),
  },
  {
    path: 'how-it-works',
    loadComponent: () =>
      import('./public-info.component').then(
        (module) => module.PublicInfoComponent,
      ),
    data: { page: 'how-it-works' },
  },
  {
    path: 'community',
    loadComponent: () =>
      import('./public-info.component').then(
        (module) => module.PublicInfoComponent,
      ),
    data: { page: 'community' },
  },
  {
    path: 'success-stories',
    loadComponent: () =>
      import('./public-info.component').then(
        (module) => module.PublicInfoComponent,
      ),
    data: { page: 'success-stories' },
  },
  {
    path: 'membership',
    loadComponent: () =>
      import('./public-info.component').then(
        (module) => module.PublicInfoComponent,
      ),
    data: { page: 'membership' },
  },
  {
    path: 'contact',
    loadComponent: () =>
      import('./public-info.component').then(
        (module) => module.PublicInfoComponent,
      ),
    data: { page: 'contact' },
  },
  {
    path: 'faq',
    loadComponent: () =>
      import('./public-info.component').then(
        (module) => module.PublicInfoComponent,
      ),
    data: { page: 'faq' },
  },
  {
    path: 'login',
    redirectTo: '/auth/login',
    pathMatch: 'full',
  },
  {
    path: 'forgot-password',
    redirectTo: '/auth/forgot-password',
    pathMatch: 'full',
  },
  {
    path: 'dashboard',
    redirectTo: '/member/dashboard',
    pathMatch: 'full',
  },
  {
    path: 'search',
    redirectTo: '/member/search',
    pathMatch: 'full',
  },
];
