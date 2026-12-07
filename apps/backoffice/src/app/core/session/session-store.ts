import { Injectable, signal } from '@angular/core';
import type { AdminUser, ApiCredential } from '../api/models';

const STORAGE_KEY = 'pixel-admin-session';
type StoredSession = { token: string; expiresAt: string; user: AdminUser };

@Injectable({ providedIn: 'root' })
export class SessionStore {
  private readonly session = signal<StoredSession | null>(this.restore());
  readonly currentUser = this.session.asReadonly();

  get token(): string | null { return this.validSession()?.token ?? null; }
  get user(): AdminUser | null { return this.validSession()?.user ?? null; }

  start(credential: ApiCredential): void {
    const session: StoredSession = { token: credential.accessToken, expiresAt: credential.expiresAt, user: credential.usuario };
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    this.session.set(session);
  }

  end(): void { sessionStorage.removeItem(STORAGE_KEY); this.session.set(null); }

  private validSession(): StoredSession | null {
    const value = this.session();
    if (value && Date.parse(value.expiresAt) > Date.now()) return value;
    if (value) this.end();
    return null;
  }

  private restore(): StoredSession | null {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (!saved) return null;
      const value = JSON.parse(saved) as StoredSession;
      return value.token && value.user?.rol === 'ADMINISTRADOR' && Date.parse(value.expiresAt) > Date.now() ? value : null;
    } catch { return null; }
  }
}
