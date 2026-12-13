import { isPlatformBrowser } from '@angular/common';
import {
  HttpInterceptorFn,
  HttpRequest,
} from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';

interface StoredAuth {
  accessToken?: string;
}

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const platformId = inject(PLATFORM_ID);
  if (!isPlatformBrowser(platformId)) {
    return next(request);
  }

  const storedAuth =
    localStorage.getItem('varmala-auth') ??
    sessionStorage.getItem('varmala-auth');

  if (!storedAuth) {
    return next(request);
  }

  try {
    const auth = JSON.parse(storedAuth) as StoredAuth;
    if (!auth.accessToken) {
      return next(request);
    }
    return next(addAuthorization(request, auth.accessToken));
  } catch {
    return next(request);
  }
};

function addAuthorization(
  request: HttpRequest<unknown>,
  accessToken: string,
): HttpRequest<unknown> {
  return request.clone({
    setHeaders: {
      Authorization: `Bearer ${accessToken}`,
    },
  });
}
