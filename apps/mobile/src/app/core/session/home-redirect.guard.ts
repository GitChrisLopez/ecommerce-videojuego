import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { OfflineKeyVault } from '../offline/offline-key-vault';
import { SessionStore } from './session-store';

export const homeRedirectGuard: CanActivateFn = async () => {
  const router = inject(Router);
  const session = inject(SessionStore);
  const vault = inject(OfflineKeyVault);
  if (session.isAuthenticated()) return router.parseUrl('/biblioteca');
  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    try {
      if (await vault.inspect()) return router.parseUrl('/biblioteca');
    } catch {
      // Continúa hacia la tienda, que explicará que requiere conexión.
    }
  }
  return router.parseUrl('/tienda');
};
