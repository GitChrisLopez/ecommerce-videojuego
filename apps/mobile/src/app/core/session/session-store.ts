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
  private expiresAt = 0;

  readonly accessToken = this.tokenState.asReadonly();
  readonly currentUser = this.userState.asReadonly();

  constructor() {
    this.restore();
  }

  isAuthenticated(): boolean {
    return this.validAccessToken() !== null;
  }

  validAccessToken(): string | null {
    const token = this.tokenState();
    if (!token) return null;
    if (this.expiresAt <= Date.now()) {
      this.end();
      return null;
    }
    return token;
  }

  start(credential: Credencial): void {
    const expiration = Date.parse(credential.expiresAt);
    if (!credential.accessToken || !Number.isFinite(expiration) || expiration <= Date.now()) {
      this.end();
      return;
    }
    const session: StoredSession = {
      accessToken: credential.accessToken,
      expiresAt: credential.expiresAt,
      usuario: credential.usuario,
    };
    this.expiresAt = expiration;
    this.tokenState.set(session.accessToken);
    this.userState.set(session.usuario);
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } catch {
      // La sesión sigue disponible en memoria durante esta pestaña.
    }
  }

  end(): void {
    try {
      sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // Limpia también el estado en memoria si el almacenamiento está bloqueado.
    }
    this.expiresAt = 0;
    this.tokenState.set(null);
    this.userState.set(null);
  }

  private restore(): void {
    try {
      const serialized = sessionStorage.getItem(SESSION_KEY);
      if (!serialized) return;
      const session = JSON.parse(serialized) as Partial<StoredSession>;
      const expiresAt = Date.parse(session.expiresAt ?? '');
      if (!session.accessToken || !Number.isFinite(expiresAt) || expiresAt <= Date.now() || !session.usuario?.id) {
        this.end();
        return;
      }
      this.expiresAt = expiresAt;
      this.tokenState.set(session.accessToken);
      this.userState.set(session.usuario);
    } catch {
      this.end();
    }
  }
}
