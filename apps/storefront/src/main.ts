import { bootstrapApplication } from '@angular/platform-browser';
import { createAppConfig } from './app/app.config';
import { App } from './app/app';

interface RuntimeConfig {
  apiBaseUrl: string;
}

async function bootstrap(): Promise<void> {
  const response = await fetch('/app-config.json', { cache: 'no-store' });
  if (!response.ok) throw new Error('No se pudo cargar la configuración de la tienda.');
  const config = await response.json() as RuntimeConfig;
  const apiUrl = new URL(config.apiBaseUrl);
  if (!['http:', 'https:'].includes(apiUrl.protocol)) throw new Error('La URL del servicio debe usar HTTP o HTTPS.');
  await bootstrapApplication(App, createAppConfig(apiUrl.toString().replace(/\/$/, '')));
}

bootstrap().catch((error: unknown) => {
  console.error(error);
  document.body.innerHTML = '<main style="max-width:40rem;margin:15vh auto;padding:2rem;font:16px system-ui"><h1>No se pudo iniciar la tienda</h1><p>Revisa el archivo app-config.json y vuelve a cargar la página.</p></main>';
});
