import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { vi } from 'vitest';
import { API_BASE_URL } from '../api/api-base-url.token';
import type { Credencial } from '../api/api-models';
import { SessionNotice } from './session-notice';
import { SessionStore } from './session-store';
import { authInterceptor } from './auth.interceptor';

describe('authInterceptor', () => {
  let http: HttpTestingController;
  let client: HttpClient;
  let session: SessionStore;
  let notice: SessionNotice;
  let router: Router;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        { provide: API_BASE_URL, useValue: 'https://api.example.test' },
      ],
    });
    http = TestBed.inject(HttpTestingController);
    client = TestBed.inject(HttpClient);
    session = TestBed.inject(SessionStore);
    notice = TestBed.inject(SessionNotice);
    router = TestBed.inject(Router);
  });

  afterEach(() => {
    http.verify();
    session.end();
    vi.restoreAllMocks();
  });

  it('attaches the current bearer token and clears session on an expired credential', () => {
    const credential = {
      accessToken: 'token-de-prueba',
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
      usuario: { id: 'cliente-1', nombre: 'Cliente', correo: 'cliente@example.test', telefono: '', rol: 'CLIENTE' },
    } as unknown as Credencial;
    session.start(credential);
    const navigation = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    client.get('https://api.example.test/orders').subscribe({ error: () => undefined });

    const request = http.expectOne('https://api.example.test/orders');
    expect(request.request.headers.get('Authorization')).toBe('Bearer token-de-prueba');
    request.flush({ success: false, error: { code: 'TOKEN_INVALIDO', message: 'Token inválido' } }, { status: 401, statusText: 'Unauthorized' });

    expect(session.isAuthenticated()).toBe(false);
    expect(notice.message()).toBe('Tu sesión terminó. Inicia sesión para continuar.');
    expect(navigation).toHaveBeenCalledWith(['/login'], { queryParams: { returnUrl: '/' } });
  });

  it('does not attach an old token to login or registration requests', () => {
    const credential = {
      accessToken: 'token-vigente',
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
      usuario: { id: 'cliente-1', nombre: 'Cliente', correo: 'cliente@example.test', telefono: '', rol: 'CLIENTE' },
    } as unknown as Credencial;
    session.start(credential);
    client.post('https://api.example.test/auth/login', {}).subscribe();
    expect(http.expectOne('https://api.example.test/auth/login').request.headers.has('Authorization')).toBe(false);
  });

  it('does not send the credential to a different origin', () => {
    const credential = {
      accessToken: 'token-vigente',
      expiresAt: new Date(Date.now() + 60_000).toISOString(),
      usuario: { id: 'cliente-1', nombre: 'Cliente', correo: 'cliente@example.test', rol: 'CLIENTE' },
    } as unknown as Credencial;
    session.start(credential);
    client.get('https://external.example.test/keys').subscribe();
    expect(http.expectOne('https://external.example.test/keys').request.headers.has('Authorization')).toBe(false);
  });

  it('clears the session and redirects when the credential expires around a request', () => {
    const expiresAt = new Date(Date.now() + 60_000).toISOString();
    session.start({
      accessToken: 'token-por-expirar',
      expiresAt,
      usuario: { id: 'cliente-1', nombre: 'Cliente', correo: 'cliente@example.test', rol: 'CLIENTE' },
    } as unknown as Credencial);
    const navigation = vi.spyOn(router, 'navigate').mockResolvedValue(true);
    client.get('https://api.example.test/orders').subscribe({ error: () => undefined });
    const request = http.expectOne('https://api.example.test/orders');
    expect(request.request.headers.get('Authorization')).toBe('Bearer token-por-expirar');

    vi.spyOn(Date, 'now').mockReturnValue(Date.parse(expiresAt) + 1);
    request.flush({ success: false, error: { code: 'TOKEN_EXPIRADO', message: 'Token expirado' } }, { status: 401, statusText: 'Unauthorized' });

    expect(session.isAuthenticated()).toBe(false);
    expect(navigation).toHaveBeenCalledWith(['/login'], { queryParams: { returnUrl: '/' } });
  });
});
