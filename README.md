# Tienda digital de videojuegos

API REST para vender videojuegos mediante keys digitales. El avance usa NestJS, TypeScript, Prisma y SQLite local. No integra una pasarela de pago real ni maneja envíos.

## Requisitos y arranque

Se requiere Node.js 20 o posterior y npm. Desde la carpeta del proyecto:

```powershell
npm install
Copy-Item .env.example .env
```

Edita `.env`: configura un `JWT_SECRET` aleatorio de al menos 32 bytes, dos contraseñas privadas para la semilla y el origen exacto de la aplicación en `FRONTEND_ORIGIN`. No compartas ni agregues `.env` al repositorio. Los valores de `.env.example` son solo de relleno.

La base local predeterminada es `prisma/dev.db`. Los comandos preparan el archivo automáticamente; no se necesita instalar ni levantar un servidor de base de datos.

```powershell
npm run prisma:generate
npm run prisma:migrate:deploy
npm run prisma:seed
npm run build
npm start
```

La API escucha en `http://localhost:3000` y la documentación interactiva en `http://localhost:3000/docs`. La semilla crea un administrador y un cliente con los nombres, correos y contraseñas definidos en `.env`, además de cuatro juegos, categorías, géneros, imágenes, un método de pago simulado y keys de prueba. Es seguro volver a ejecutar `npm run prisma:seed`.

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

## Documento PDF

Consulta el [modelo de datos, puntos de entrada REST y permisos por rol](output/pdf/avance-2-modelo-datos-api-roles.pdf). El archivo [.env.example](.env.example) contiene únicamente marcadores de configuración; reemplázalos localmente en .env.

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
