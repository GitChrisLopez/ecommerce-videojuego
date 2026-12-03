import { ApplicationConfig, isDevMode, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { provideServiceWorker } from '@angular/service-worker';
import { routes } from './app.routes';
import { API_BASE_URL } from './core/api/api-base-url.token';
import { authInterceptor } from './core/session/auth.interceptor';

export function createAppConfig(apiBaseUrl: string): ApplicationConfig {
  return {
    providers: [
      provideBrowserGlobalErrorListeners(),
      { provide: LOCALE_ID, useValue: 'es-MX' },
      provideRouter(routes),
      provideHttpClient(withInterceptors([authInterceptor])),
      provideServiceWorker('ngsw-worker.js', {
        enabled: !isDevMode(),
        registrationStrategy: 'registerWhenStable:30000',
      }),
      { provide: API_BASE_URL, useValue: apiBaseUrl },
    ],
  };
}
