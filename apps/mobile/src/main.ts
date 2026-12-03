import { bootstrapApplication } from '@angular/platform-browser';
import { createAppConfig } from './app/app.config';
import { App } from './app/app';

interface RuntimeConfig {
  apiBaseUrl: string;
}

async function bootstrap(): Promise<void> {
  const response = await fetch('/app-config.json', { cache: 'no-store' });
  if (!response.ok) throw new Error('No se pudo leer la configuración del servicio.');
  const config = await response.json() as RuntimeConfig;
  const apiUrl = new URL(config.apiBaseUrl);
  if (!['http:', 'https:'].includes(apiUrl.protocol)) {
    throw new Error('La dirección del servicio debe usar HTTP o HTTPS.');
  }
  await bootstrapApplication(App, createAppConfig(apiUrl.toString().replace(/\/$/, '')));
}

bootstrap().catch((error: unknown) => {
  console.error(error);
  document.body.innerHTML = '<main><h1>No se pudo iniciar GameStore</h1><p>Revisa app-config.json y vuelve a cargar.</p></main>';
});
