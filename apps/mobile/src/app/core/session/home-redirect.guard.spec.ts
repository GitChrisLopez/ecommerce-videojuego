import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, UrlTree } from '@angular/router';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { OfflineKeyVault } from '../offline/offline-key-vault';
import { homeRedirectGuard } from './home-redirect.guard';
import { SessionStore } from './session-store';

describe('homeRedirectGuard', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
    TestBed.resetTestingModule();
  });

  it('opens the library directly when a local vault exists and the browser is offline', async () => {
    vi.stubGlobal('navigator', { onLine: false });
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: SessionStore, useValue: { isAuthenticated: () => false } },
        { provide: OfflineKeyVault, useValue: { inspect: async () => ({ cantidadKeys: 1, sincronizadoEn: '2026-12-02T20:00:00Z' }) } },
      ],
    });
    const result = await TestBed.runInInjectionContext(() => homeRedirectGuard({} as never, { url: '/' } as never));
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/biblioteca');
  });

  it('opens the public store when the offline device has no saved vault', async () => {
    vi.stubGlobal('navigator', { onLine: false });
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        { provide: SessionStore, useValue: { isAuthenticated: () => false } },
        { provide: OfflineKeyVault, useValue: { inspect: async () => null } },
      ],
    });
    const result = await TestBed.runInInjectionContext(() => homeRedirectGuard({} as never, { url: '/' } as never));
    expect(TestBed.inject(Router).serializeUrl(result as UrlTree)).toBe('/tienda');
  });
});
