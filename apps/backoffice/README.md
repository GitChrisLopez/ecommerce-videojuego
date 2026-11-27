# Panel administrativo de videojuegos

Aplicación Angular independiente para el personal de la tienda. Usa el mismo servicio NestJS que el portal público y solo permite operar con una cuenta de rol `ADMINISTRADOR`.

## Requisitos

- Node.js 24.15 o posterior dentro de la rama 24, o Node.js 26 o posterior.
- npm.
- API iniciada y base lista con migraciones y semilla.

## Arrancar

Desde la raíz del repositorio, instala las dependencias e inicia la API:

```powershell
npm ci
npm run prisma:generate
npm run prisma:migrate:deploy
npm run prisma:seed
npm run start:dev
```

En otra terminal, desde la raíz, instala y levanta el panel:

```powershell
npm --prefix apps/backoffice ci
npm --prefix apps/backoffice start
```

Abre `http://localhost:4300`. Inicia sesión con el correo y la contraseña configurados en `SEED_ADMIN_EMAIL` y `SEED_ADMIN_PASSWORD` dentro del `.env` local. La cuenta debe existir tras correr `npm run prisma:seed`.

## URL de la API y CORS

El panel lee `apiBaseUrl` desde [`public/app-config.json`](public/app-config.json). El valor de ejemplo es `http://localhost:3000`; cambia ese valor si el servicio usa otra dirección.

La API debe permitir el origen del panel en `FRONTEND_ORIGINS`. El ejemplo del repositorio incluye `http://localhost:4200` para el portal de cliente y `http://localhost:4300` para el backoffice. Usa una lista de orígenes exactos separados por coma, sin rutas ni comodines. Si conservas la variable antigua `FRONTEND_ORIGIN`, el servicio la acepta como origen único.

Las imágenes de catálogo se suben al servicio mediante `POST /uploads/images`; solo los administradores pueden subirlas. El servicio las guarda bajo `UPLOADS_DIR` (por defecto `uploads/`) y entrega una URL para asociarla al producto. Esa carpeta no se sube al repositorio.

## Módulos

- **Resumen:** órdenes, ventas, stock bajo y productos más vendidos por periodo.
- **Productos:** listado, búsqueda, filtros, detalle, alta, edición y activación/desactivación.
- **Categorías y géneros:** crear, renombrar y eliminar valores del catálogo.
- **Inventario:** agregar o retirar keys digitales con motivo e historial.
- **Órdenes:** buscar por fecha, estado y correo, y consultar productos, cantidades, importe y cliente.

Los estados de orden reflejan el pago digital. No se actualizan manualmente como si hubiera envío físico.

## Comprobar y compilar

```powershell
npm --prefix apps/backoffice run build
npm --prefix apps/backoffice test -- --watch=false
```

El documento con el mapa de pantallas, los casos de uso y los permisos se encuentra en [`../../output/pdf/avance-4-mapa-panel-administrativo.pdf`](../../output/pdf/avance-4-mapa-panel-administrativo.pdf).
