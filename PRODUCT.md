# Producto

<!-- impeccable:product-schema 1 -->

## Plataforma

web

## Usuarios

Los clientes de la tienda de videojuegos usan la aplicación móvil para explorar juegos, comprar keys digitales, consultar sus órdenes y volver a ver las keys que ya poseen. El personal usa una aplicación administrativa separada y queda fuera del público de esta PWA.

## Propósito del producto

La tienda vende videojuegos y asigna una key digital después de aprobar la compra. La aplicación móvil ofrece el mismo recorrido de compra en línea que el portal público y permite volver a consultar las keys sincronizadas cuando no hay conexión. El resultado buscado es que el cliente compre en línea y pueda recuperar su key después sin internet.

## Posicionamiento

Cada compra digital completada entrega una key del juego. La aplicación móvil amplía esa entrega con una billetera local cifrada; no permite comprar ni sincronizar órdenes nuevas sin conexión.

## Contexto operativo

Los clientes usan una PWA instalable en el navegador del teléfono. El catálogo, el inicio de sesión, el checkout, las reseñas y la sincronización de órdenes requieren acceso a la API. Sin conexión solo pueden consultar keys sincronizadas, después de desbloquearlas con una frase local. Por ahora se puede probar en navegador; la revisión final en un teléfono real queda pendiente.

## Capacidades y restricciones

- La aplicación móvil es un proyecto Angular independiente que consume la API NestJS existente.
- El cliente puede registrarse, iniciar sesión, explorar y filtrar el catálogo, ver detalles y reseñas, crear reseñas elegibles, usar el carrito, completar un checkout simulado en línea y consultar órdenes y keys asignadas.
- La API decide el acceso, las compras, el stock y si el cliente puede reseñar un juego después de una compra aprobada.
- Las keys sin conexión se cifran en el almacenamiento del navegador con Web Crypto y una frase ingresada en el dispositivo. La frase no se envía a la API. Si faltan las funciones criptográficas o el almacenamiento persistente requerido, la billetera funciona solo en línea.
- El cifrado del navegador no equivale al llavero del sistema operativo y no protege contra código del mismo origen comprometido. La PWA no incluye funciones administrativas, envíos físicos, pasarela real de pago ni compras sin conexión.
- El service worker guarda solo los recursos de la aplicación. No guarda respuestas de la API, credenciales ni keys.
- Cerrar sesión o cambiar de cuenta elimina la bóveda local. La integración con `main` se pospone hasta revisar la rama móvil.

## Compromisos de marca

Usar español claro en las instrucciones y errores. Mantener el nombre GameStore y la identidad del portal actual cuando la PWA necesite continuidad. No presentar el pago simulado como real ni el cifrado del navegador como protección de hardware.

## Evidencia disponible

El repositorio contiene un portal para clientes, una API NestJS, una semilla de desarrollo y rutas de API para órdenes y reseñas. No hay un teléfono real disponible durante esta etapa. El usuario grabará el video; su guion se guardará en un archivo aparte, fuera del repositorio.

## Principios del producto

- La API determina qué acciones puede realizar un cliente.
- Una key comprada solo se muestra al dueño de la orden.
- El acceso sin conexión es de solo lectura e indica la fecha de última sincronización.
- Los errores explican el problema y el siguiente paso útil en lenguaje cotidiano.
