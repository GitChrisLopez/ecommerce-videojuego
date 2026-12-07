import { registerLocaleData } from '@angular/common';
import localeEsMx from '@angular/common/locales/es-MX';
import { bootstrapApplication } from '@angular/platform-browser';
import { createAppConfig } from './app/app.config';
import { App } from './app/app';

interface RuntimeConfig {
  apiBaseUrl: string;
}

const API_URL_CACHE_KEY = 'gamestore-api-base-url';
registerLocaleData(localeEsMx);

async function bootstrap(): Promise<void> {
  let apiBaseUrl = '';
  try {
    const response = await fetch('/app-config.json', { cache: 'no-store' });
    if (!response.ok) throw new Error('No se pudo leer la configuración del servicio.');
    const config = await response.json() as RuntimeConfig;
    apiBaseUrl = normalizeApiUrl(config.apiBaseUrl);
    try {
      localStorage.setItem(API_URL_CACHE_KEY, apiBaseUrl);
    } catch {
      // La URL no es un secreto y solo se usa para poder abrir la app sin red.
    }
  } catch {
    try {
      apiBaseUrl = normalizeApiUrl(localStorage.getItem(API_URL_CACHE_KEY) ?? '');
    } catch {
      apiBaseUrl = '';
    }
  }
  await bootstrapApplication(App, createAppConfig(apiBaseUrl));
}

function normalizeApiUrl(value: string): string {
  const apiUrl = new URL(value);
  if (!['http:', 'https:'].includes(apiUrl.protocol)) {
    throw new Error('La dirección del servicio debe usar HTTP o HTTPS.');
  }
  return apiUrl.toString().replace(/\/$/, '');
}

bootstrap().catch((error: unknown) => {
  console.error(error);
  document.body.innerHTML = '<main><h1>No se pudo iniciar GameStore</h1><p>Revisa app-config.json y vuelve a cargar.</p></main>';
});
