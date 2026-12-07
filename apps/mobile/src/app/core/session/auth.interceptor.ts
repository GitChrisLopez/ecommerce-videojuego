import { inject } from '@angular/core';
import { HttpInterceptorFn } from '@angular/common/http';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { API_BASE_URL } from '../api/api-base-url.token';
import { SessionNotice } from './session-notice';
import { SessionStore } from './session-store';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const session = inject(SessionStore);
  const notice = inject(SessionNotice);
  const router = inject(Router);
  const apiBaseUrl = inject(API_BASE_URL).replace(/\/$/, '');
  const isApiRequest = request.url === apiBaseUrl || request.url.startsWith(`${apiBaseUrl}/`);
  const token = session.accessToken();
  const validToken = session.validAccessToken();
  const isAuthEntry = /\/auth\/(login|register)(\?|$)/.test(request.url);
  const outgoing = validToken && isApiRequest && !isAuthEntry
    ? request.clone({ setHeaders: { Authorization: `Bearer ${validToken}` } })
    : request;

  return next(outgoing).pipe(catchError((error: unknown) => {
    if (error && typeof error === 'object' && 'status' in error && error.status === 401 && token && !isAuthEntry) {
      const returnUrl = router.url;
      session.end();
      notice.show('Tu sesión terminó. Inicia sesión para continuar.');
      void router.navigate(['/login'], { queryParams: { returnUrl } });
    }
    return throwError(() => error);
  }));
};
