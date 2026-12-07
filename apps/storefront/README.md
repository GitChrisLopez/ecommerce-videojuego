# Portal público de videojuegos

Aplicación independiente de Angular para los casos de uso de clientes. Usa Angular standalone, Router, formularios reactivos y un cliente HTTP centralizado. La aplicación no contiene catálogo de ejemplo ni escribe directo en la base de datos: todas las operaciones pasan por la API NestJS.

## Requisitos

- Node.js 24.15 o posterior dentro de la rama 24, o Node.js 26 o posterior; versión validada: 24.18.0.
- npm.
- API del proyecto en ejecución y una base preparada con `npm run prisma:migrate:deploy` y `npm run prisma:seed` desde la raíz.

## Instalar y ejecutar

Desde la raíz del repositorio:

```powershell
npm --prefix apps/storefront ci
npm --prefix apps/storefront start -- --host localhost --port 4200
```

En otra terminal, desde la raíz, ejecuta la API con sus variables y base ya configuradas:

```powershell
npm run start:dev
```

Abre `http://localhost:4200`. La API local debe aceptar ese origen: en el `.env` de la raíz establece `FRONTEND_ORIGIN=http://localhost:4200`. Edita esa variable conservando las demás; no copies el ejemplo encima de un `.env` que ya tenga datos locales.

## Dirección del servicio

La aplicación descarga [`public/app-config.json`](public/app-config.json) al inicio. `apiBaseUrl` debe contener la dirección base de la API, sin requerir una recompilación del código al cambiar de entorno. El valor local predeterminado es `http://localhost:3000`.

El cliente HTTP agrega la credencial Bearer a las peticiones autenticadas, interpreta el envoltorio uniforme `{ success, data }` y traduce los errores comunes. Los tipos usados por las características se derivan del OpenAPI del servicio en `src/app/core/api/generated/api-types.ts`.

Con la API en ejecución, actualiza esos tipos con:

```powershell
npm run start:dev
npm --prefix apps/storefront run contracts:generate
```

Por defecto, el generador consulta `http://localhost:3000/docs-json`. Para otra dirección define `API_OPENAPI_URL` antes de ejecutarlo.

## Casos de uso incluidos

- Explorar juegos activos y con keys disponibles; buscar, filtrar por categoría, género y precio, y ordenar por nombre o precio.
- Consultar el detalle de un juego en una ruta compartible, imágenes, disponibilidad, clasificación, categorías, géneros y reseñas.
- Registrarse e iniciar sesión como cliente; cerrar sesión y continuar en la ruta solicitada después de entrar.
- Agregar juegos al carrito, ajustar cantidades, quitar productos y ver el subtotal.
- Confirmar un checkout digital con método simulado, crear el método si la cuenta todavía no tiene uno y consultar las keys entregadas.
- Consultar historial y detalle de órdenes, incluso después de volver a entrar a la cuenta.
- Leer y escribir reseñas. El servicio aplica la regla de que el cliente debe haber completado una compra del juego.

El alcance no omite casos de uso del storefront del catálogo. El panel administrativo, los envíos físicos y una pasarela real de pago no pertenecen a este portal: los productos son digitales y el avance del servicio define pagos simulados. La interfaz facilita la navegación; la API conserva la protección de roles y reglas de negocio.

La semilla de la API ya aporta la cuenta de cliente de prueba, juegos, géneros, categorías, imágenes, keys y un método simulado. No incluye órdenes precargadas, para que el historial vacío pueda recorrerse antes de completar una compra.

## Comandos

```powershell
npm run build
npm test -- --watch=false
```

El build de producción se escribe en `dist/storefront` y el servidor de desarrollo usa el puerto 4200.
