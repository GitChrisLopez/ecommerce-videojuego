import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SessionStore } from './session-store';

export const guestGuard: CanActivateFn = () => {
  const router = inject(Router);
  return inject(SessionStore).isAuthenticated() ? router.parseUrl('/biblioteca') : true;
};
