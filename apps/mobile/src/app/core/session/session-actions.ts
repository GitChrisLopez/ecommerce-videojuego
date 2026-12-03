import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { OfflineKeyVault } from '../offline/offline-key-vault';
import { SessionNotice } from './session-notice';
import { SessionStore } from './session-store';

@Injectable({ providedIn: 'root' })
export class SessionActions {
  private readonly router = inject(Router);
  private readonly session = inject(SessionStore);
  private readonly vault = inject(OfflineKeyVault);
  private readonly notice = inject(SessionNotice);

  logout(): void {
    if (!window.confirm('Al salir se borrará la copia cifrada de tus keys en este dispositivo. ¿Continuar?')) return;
    this.session.end();
    void this.router.navigateByUrl('/tienda');
    void this.vault.clear().catch(() => this.notice.show('Cerraste sesión, pero no pudimos borrar la copia local. Revísala desde Biblioteca.'));
  }
}
