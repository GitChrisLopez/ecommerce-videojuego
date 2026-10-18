# Escenarios del dominio digital

Desde la raíz del proyecto:

```sh
npm ci
npm run escenarios
```

El programa usa `CheckoutService`, el contrato `TiendaRepository` con su implementación en memoria y un procesador de pago simulado. Ejecuta cinco comprobaciones:

1. Una compra aprobada completa la orden, asigna keys existentes y permite reseñar el juego comprado.
2. Una compra sin keys disponibles se rechaza.
3. Una compra de producto inactivo se rechaza sin cambiar sus keys.
4. Una reseña sin una compra aprobada se rechaza.
5. Un pago rechazado queda guardado con su motivo y no vende ni asigna keys.

Las keys de prueba usan valores marcados como `TEST-*`; no son credenciales comerciales. No se necesitan servidor, base de datos ni datos de tarjeta. El repositorio vuelve a comprobar el inventario y asigna las keys en una operación atómica en memoria.
