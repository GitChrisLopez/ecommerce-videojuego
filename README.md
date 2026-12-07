# Tienda digital de videojuegos

API REST para vender videojuegos mediante keys digitales. El avance usa NestJS, TypeScript, Prisma y SQLite local. No integra una pasarela de pago real ni maneja envíos.

## Requisitos y arranque

Se requiere Node.js 20 o posterior y npm. Desde la carpeta del proyecto:

```powershell
npm install
Copy-Item .env.example .env
```

Edita `.env`: configura un `JWT_SECRET` aleatorio de al menos 32 bytes, dos contraseñas privadas para la semilla y los orígenes exactos de las aplicaciones en `FRONTEND_ORIGINS` (por ejemplo `http://localhost:4200,http://localhost:4201,http://localhost:4300`). No compartas ni agregues `.env` al repositorio. Los valores de `.env.example` son solo de relleno.

La base local predeterminada es `prisma/dev.db`. Los comandos preparan el archivo automáticamente; no se necesita instalar ni levantar un servidor de base de datos.

```powershell
npm run prisma:generate
npm run prisma:migrate:deploy
npm run prisma:seed
npm run build
npm start
```

La API escucha en `http://localhost:3000` y la documentación interactiva en `http://localhost:3000/docs`. La semilla crea un administrador y un cliente con los nombres, correos y contraseñas definidos en `.env`, además de doce juegos, categorías, géneros, imágenes, un método de pago simulado y keys de prueba. Es seguro volver a ejecutar `npm run prisma:seed`.

Para crear una migración mientras se desarrolla el modelo:

```powershell
npm run prisma:migrate:dev -- --name descripcion_del_cambio
```

El historial versionado está en `prisma/migrations`. En otra computadora, usa `prisma:migrate:deploy` para aplicar todas las migraciones pendientes.

## Pruebas

```powershell
npm test
```

Las pruebas ejecutan los escenarios del dominio, compilan la API y prueban la aplicación contra una base SQLite temporal: migraciones desde cero, semilla repetible, hashes de contraseñas, autenticación, roles, validación, errores HTTP, CORS, Swagger, registro de peticiones, compra y concurrencia sobre la última key.

## Persistencia y reglas

`TiendaRepository` está declarado en `src/dominio/tienda.repository.ts`; `TiendaMemoriaRepository` y `TiendaPrismaRepository` implementan el mismo contrato. `PersistenceModule` contiene la única selección, controlada con `PERSISTENCE_ADAPTER=prisma` o `PERSISTENCE_ADAPTER=memory`. El servicio de dominio `CheckoutService` solo recibe el contrato y el contrato del procesador de pago.

El inventario se cuenta a partir de keys disponibles. El checkout guarda orden, pago y asignación de keys en una transacción; la key vendida queda vinculada a la orden. Las keys retiradas por un ajuste conservan su registro y el motivo del ajuste. Una compra aprobada completa la orden; un pago rechazado registra pago y orden cancelada, conserva las keys y devuelve un conflicto de regla de negocio.

El registro público siempre crea clientes. El JWT firmado dura 60 minutos y cada petición protegida consulta el usuario y su rol actual. Las contraseñas se almacenan con bcrypt. El pago solo es simulado y no recibe ni almacena datos de tarjeta.

## Portal público del cliente

El storefront es una aplicación Angular independiente ubicada en [`apps/storefront`](apps/storefront/README.md). Requiere Node.js 24.15 o posterior dentro de la rama 24, o Node.js 26 o posterior (el proyecto se validó con Node 24.18.0); la API NestJS puede ejecutarse por separado. La interfaz consume el servicio por HTTP y no incluye un panel administrativo.

En una terminal prepara y ejecuta la API según los pasos anteriores. En otra, instala y levanta el portal:

```powershell
npm --prefix apps/storefront ci
npm --prefix apps/storefront start -- --host localhost --port 4200
```

Abre `http://localhost:4200`. La dirección de la API se configura en [`apps/storefront/public/app-config.json`](apps/storefront/public/app-config.json). Para desarrollo local debe apuntar a `http://localhost:3000`. En el `.env` local de la API, `FRONTEND_ORIGINS` debe incluir `http://localhost:4200`, `http://localhost:4201` y `http://localhost:4300`; si el archivo ya existe, cambia solo esa variable para conservar el resto de la configuración. No reemplaces ni publiques `.env`.

El portal incluye catálogo, filtros, detalle compartible, reseñas, registro, inicio y cierre de sesión, carrito, checkout digital e historial de pedidos. La semilla no crea órdenes: el historial comienza vacío y se llena al comprar desde el portal. Si una cuenta recién creada no tiene método de pago, puede crear uno simulado desde el checkout sin introducir datos bancarios.

Para compilar y ejecutar sus pruebas:

```powershell
npm --prefix apps/storefront run build
npm --prefix apps/storefront test -- --watch=false
```

Para actualizar los contratos del frontend desde Swagger, levanta primero la API y ejecuta `npm --prefix apps/storefront run contracts:generate`. El generador lee `http://localhost:3000/docs-json`; puedes cambiar la dirección con `API_OPENAPI_URL`.

## Panel administrativo

El backoffice es una tercera aplicación Angular independiente en [`apps/backoffice`](apps/backoffice/README.md). El acceso requiere una cuenta con rol `ADMINISTRADOR`; la semilla crea esa cuenta usando las credenciales privadas de `.env`.

En una terminal prepara e inicia la API según los pasos anteriores. En otra terminal, instala y ejecuta el panel:

```powershell
npm --prefix apps/backoffice ci
npm --prefix apps/backoffice start
```

Abre `http://localhost:4300`. La dirección de la API se define en [`apps/backoffice/public/app-config.json`](apps/backoffice/public/app-config.json). Si usas otro puerto, ajusta `apiBaseUrl` y agrega el origen exacto del panel a `FRONTEND_ORIGINS` en el `.env` local de la API. No reemplaces las otras variables.

El panel administra productos, imágenes, categorías, géneros, inventario digital, órdenes y métricas. Las imágenes se guardan en `UPLOADS_DIR` (por defecto `uploads/`), fuera de la base de datos; la carpeta se ignora en Git.

Para compilar y ejecutar sus pruebas:

```powershell
npm --prefix apps/backoffice run build
npm --prefix apps/backoffice test -- --watch=false
```

## PWA móvil del cliente

La PWA móvil es una aplicación Angular independiente, documentada en [apps/mobile](apps/mobile/README.md). Reutiliza la API y cubre catálogo, compra, reseñas, órdenes y biblioteca cifrada. Para ejecutarla junto con el portal y el panel, usa `http://localhost:4201`; el `.env.example` ya incluye los tres orígenes de desarrollo.

## Documento PDF

Consulta el [modelo de datos, puntos de entrada REST y permisos por rol](output/pdf/avance-2-modelo-datos-api-roles.pdf). El archivo [.env.example](.env.example) contiene únicamente marcadores de configuración; reemplázalos localmente en .env.

Para el portal público, consulta el [mapa de pantallas, casos de uso y alcance](output/pdf/mapa-pantallas-y-casos-uso-storefront.pdf).

Para el personal, consulta el [mapa del panel administrativo, casos de uso y permisos](output/pdf/avance-4-mapa-panel-administrativo.pdf).

## Recursos principales

- `POST /auth/register`, `POST /auth/login`
- `GET /products`, `GET /products/:id`; administración de catálogo en `POST /products`, `PATCH /products/:id` y `GET /products/admin`
- `GET/POST/PATCH/DELETE /categories` y `/genres`
- `GET/POST/PATCH/DELETE /cart` y `/cart/items`
- `GET/POST /orders`; el cliente solo consulta sus órdenes
- `GET/POST/PATCH /payment-methods`, `GET /payments`
- `GET/POST /reviews`
- `GET/POST /inventory/adjustments`
- `GET /admin/summary`
- `GET /users/me`; `GET /users` es solo para administradores

Las operaciones administrativas requieren `Authorization: Bearer <token>` y rol `ADMINISTRADOR`. Los errores usan una estructura común; la validación responde 400, los recursos faltantes 404, credenciales ausentes o inválidas 401, el rol equivocado 403 y las reglas de negocio 409.
