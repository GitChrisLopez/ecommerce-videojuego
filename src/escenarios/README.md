# Escenarios del checkout

Desde la raíz del proyecto:

```sh
npm ci
npm run escenarios
```

El programa utiliza `CheckoutService` y el repositorio en memoria existentes:

1. Compra de dos copias de Elden Ring: verifica la orden, el total y el descuento de stock.
2. Compra de Undertale sin existencias: espera `StockInsuficienteError` y verifica que el stock permanezca en cero.
3. Compra de GTA 6 inactivo: espera `ProductoInactivoError` y verifica que el stock no cambie.

Cada escenario usa un repositorio nuevo. Los rechazos esperados cuentan como éxito; un error distinto o una aceptación inesperada hace que el programa termine con código 1.

La compilación se guarda en `dist`, que ya está ignorado por Git. No se necesita servidor ni base de datos. Estos escenarios prueban el comportamiento actual; no verifican concurrencia ni transacciones.
