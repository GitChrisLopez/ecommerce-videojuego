# PWA móvil GameStore

Aplicación Angular independiente para clientes. Se conecta por HTTP a la API NestJS; no contiene panel administrativo ni simula respuestas del catálogo.

## Requisitos

- Node.js 24.15 o posterior dentro de la rama 24, o Node.js 26 o posterior.
- La API levantada en `http://localhost:3000` y con la semilla ejecutada.
- Para el funcionamiento PWA fuera de `localhost`, publicar la app sobre HTTPS.

## Instalar y ejecutar

Desde la raíz del repositorio instala las dependencias:

```powershell
npm --prefix apps/mobile ci
```

Configura la dirección de la API en `apps/mobile/public/app-config.json`:

```json
{
  "apiBaseUrl": "http://localhost:3000"
}
```

En el `.env` de la API, `FRONTEND_ORIGINS` debe incluir `http://localhost:4201`. Para ejecutar al mismo tiempo el portal, la PWA y el panel, configura `http://localhost:4200`, `http://localhost:4201` y `http://localhost:4300`. El archivo `.env.example` incluye estos orígenes de desarrollo.

```powershell
npm --prefix apps/mobile start -- --host localhost --port 4201
```

Abre `http://localhost:4201`. Para probar la instalación y el service worker, usa el build de producción:

```powershell
npm --prefix apps/mobile run build
npm --prefix apps/mobile start -- --configuration production --host localhost --port 4201
```

En el navegador, usa la opción de instalar GameStore. Para probar el modo sin conexión, sincroniza primero una biblioteca, crea una frase local, vuelve a abrir `/biblioteca` y activa el modo sin conexión en las herramientas del navegador.

## Contratos y verificación

Con la API encendida, actualiza los tipos desde Swagger:

```powershell
npm --prefix apps/mobile run contracts:generate
```

El generador consulta `http://localhost:3000/docs-json`. Para otra dirección, define `API_OPENAPI_URL` antes de ejecutarlo. Los iconos PNG de 192 y 512 píxeles se derivan de `public/icon.svg` con `npm --prefix apps/mobile run icons:generate`.

Ejecuta build y pruebas:

```powershell
npm --prefix apps/mobile run build
npm --prefix apps/mobile test -- --watch=false
```

## Bóveda de keys

El usuario inicia sesión con la API para sincronizar órdenes completadas. Si el navegador permite un contexto seguro, Web Crypto e IndexedDB, la app cifra la copia local con AES‑GCM y una clave derivada de una frase que solo se escribe en el dispositivo. IndexedDB conserva texto cifrado, no la frase ni las keys en claro. Si falta cualquiera de esas funciones, la biblioteca funciona en línea y no guarda las keys localmente.

La frase no se puede recuperar desde la tienda. La sesión del servidor dura lo que indique el JWT y solo se conserva durante la sesión del navegador. El cierre de sesión explícito ofrece borrar también la copia cifrada. Si una sesión expira, la copia local permanece bloqueada y se puede abrir con su frase; el service worker almacena solo archivos de la aplicación, nunca respuestas de la API, credenciales ni keys.

El cifrado del navegador no usa el llavero del sistema operativo ni protege contra código malicioso ejecutado desde el mismo origen. La PWA no permite checkout sin conexión. La prueba en un teléfono real queda pendiente.
