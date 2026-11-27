import { inject } from '@angular/core';
import { CanActivateFn, CanActivateChildFn, Router } from '@angular/router';
import { SessionStore } from './session-store';

function authorized(returnUrl: string): boolean | ReturnType<Router['createUrlTree']> {
  const session = inject(SessionStore);
  const router = inject(Router);
  if (session.user?.rol === 'ADMINISTRADOR') return true;
  return router.createUrlTree(['/login'], { queryParams: { returnUrl } });
}

export const adminGuard: CanActivateFn = (_route, state) => authorized(state.url);
export const adminChildGuard: CanActivateChildFn = (_route, state) => authorized(state.url);
