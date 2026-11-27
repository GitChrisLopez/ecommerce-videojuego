import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { SessionStore } from './core/session/session-store';

describe('App', () => {
  beforeEach(async () => {
    sessionStorage.clear();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('stores and clears the administrator credential for the browser session', () => {
    const session = TestBed.inject(SessionStore);
    session.start({ accessToken: 'signed-token', tokenType: 'Bearer', expiresAt: new Date(Date.now() + 60_000).toISOString(), usuario: { id: 'admin-1', nombre: 'Admin', correo: 'admin@example.test', rol: 'ADMINISTRADOR' } });
    expect(session.token).toBe('signed-token');
    expect(session.user?.rol).toBe('ADMINISTRADOR');
    session.end();
    expect(session.token).toBeNull();
  });
});
