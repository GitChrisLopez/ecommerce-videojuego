import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { API_BASE_URL } from './core/api/api-base-url.token';
import { authInterceptor } from './core/session/auth.interceptor';

export function createAppConfig(apiBaseUrl: string): ApplicationConfig {
  return {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor])),
    { provide: API_BASE_URL, useValue: apiBaseUrl },
  ],
  };
}
