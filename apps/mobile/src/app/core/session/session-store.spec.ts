import { TestBed } from '@angular/core/testing';
import type { Credencial } from '../api/api-models';
import { SessionStore } from './session-store';

const STORAGE_KEY = 'tienda-digital-session';

function credential(expiresAt = new Date(Date.now() + 60_000).toISOString()): Credencial {
  return {
    accessToken: 'token-de-prueba',
    tokenType: 'Bearer',
    expiresAt,
    usuario: {
      id: 'cliente-1',
      nombre: 'Cliente de prueba',
      correo: 'cliente@example.test',
      telefono: '6620000000',
      rol: 'CLIENTE',
    },
  };
}

describe('SessionStore', () => {
  beforeEach(() => {
    sessionStorage.clear();
    TestBed.configureTestingModule({});
  });

  afterEach(() => sessionStorage.clear());

  it('stores a customer credential only for this browser session', () => {
    const session = TestBed.inject(SessionStore);
    session.start(credential());

    expect(session.isAuthenticated()).toBe(true);
    expect(session.currentUser()?.rol).toBe('CLIENTE');
    expect(JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? '{}').accessToken).toBe('token-de-prueba');

    session.end();
    expect(session.isAuthenticated()).toBe(false);
    expect(sessionStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('discards credentials that have already expired', () => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(credential(new Date(Date.now() - 1_000).toISOString())));
    const session = TestBed.inject(SessionStore);

    expect(session.isAuthenticated()).toBe(false);
    expect(session.accessToken()).toBeNull();
    expect(sessionStorage.getItem(STORAGE_KEY)).toBeNull();
  });
});
