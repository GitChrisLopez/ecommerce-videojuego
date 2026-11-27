import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { SessionStore } from './session-store';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const session = inject(SessionStore);
  const router = inject(Router);
  const token = session.token;
  const authorized = token ? request.clone({ setHeaders: { Authorization: `Bearer ${token}` } }) : request;
  return next(authorized).pipe(catchError((error: unknown) => {
    if (token && typeof error === 'object' && error !== null && 'status' in error && error.status === 401) {
      const returnUrl = router.url;
      session.end();
      void router.navigate(['/login'], { queryParams: { expired: '1', returnUrl } });
    }
    return throwError(() => error);
  }));
};
