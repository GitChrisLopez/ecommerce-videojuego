import { Injectable, signal } from '@angular/core';
import type { Credencial, UsuarioCliente } from '../api/api-models';

const SESSION_KEY = 'tienda-digital-session';

interface StoredSession {
  accessToken: string;
  expiresAt: string;
  usuario: UsuarioCliente;
}

@Injectable({ providedIn: 'root' })
export class SessionStore {
  private readonly tokenState = signal<string | null>(null);
  private readonly userState = signal<UsuarioCliente | null>(null);

  readonly accessToken = this.tokenState.asReadonly();
  readonly currentUser = this.userState.asReadonly();

  constructor() {
    this.restore();
  }

  isAuthenticated(): boolean {
    return this.tokenState() !== null;
  }

  start(credential: Credencial): void {
    const session: StoredSession = {
      accessToken: credential.accessToken,
      expiresAt: credential.expiresAt,
      usuario: credential.usuario,
    };
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    this.tokenState.set(session.accessToken);
    this.userState.set(session.usuario);
  }

  end(): void {
    sessionStorage.removeItem(SESSION_KEY);
    this.tokenState.set(null);
    this.userState.set(null);
  }

  private restore(): void {
    try {
      const serialized = sessionStorage.getItem(SESSION_KEY);
      if (!serialized) return;
      const session = JSON.parse(serialized) as Partial<StoredSession>;
      if (!session.accessToken || !session.expiresAt || !session.usuario?.id) {
        this.end();
        return;
      }
      this.tokenState.set(session.accessToken);
      this.userState.set(session.usuario);
    } catch {
      this.end();
    }
  }
}
