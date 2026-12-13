import { isPlatformBrowser } from '@angular/common';
import { inject, PLATFORM_ID } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

interface StoredAuth {
  role?: 'member' | 'admin';
}

export const authGuard: CanActivateFn = () => {
  const platformId = inject(PLATFORM_ID);
  const router = inject(Router);

  if (!isPlatformBrowser(platformId)) {
    return true;
  }

  const storedAuth =
    localStorage.getItem('varmala-auth') ??
    sessionStorage.getItem('varmala-auth');

  if (!storedAuth) {
    return router.createUrlTree(['/auth/login']);
  }

  try {
    const auth = JSON.parse(storedAuth) as StoredAuth;
    return auth.role === 'admin'
      ? router.createUrlTree(['/admin/dashboard'])
      : true;
  } catch {
    return router.createUrlTree(['/auth/login']);
  }
};
