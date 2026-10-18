# Modelo entidad–relación

Modelo persistido por Prisma en SQLite. El stock no se almacena como contador: se obtiene contando las keys cuyo estado sea `DISPONIBLE`.

```mermaid
erDiagram
    USUARIO {
        string id PK
        string nombre
        string correo UK
        string telefono
        string passwordHash
        string rol
        datetime creadoEn
        datetime actualizadoEn
    }
    PRODUCTO {
        string id PK
        string nombre
        string descripcion
        int precioCentavos
        int umbralStockBajo
        boolean activo
        string clasificacionSistema
        string clasificacionValor
        datetime creadoEn
        datetime actualizadoEn
    }
    IMAGEN_PRODUCTO {
        string id PK
        string url
        string textoAlt
        int posicion
        string productoId FK
    }
    CATEGORIA {
        string id PK
        string nombre UK
    }
    PRODUCTO_CATEGORIA {
        string productoId PK, FK
        string categoriaId PK, FK
    }
    GENERO {
        string id PK
        string nombre UK
    }
    PRODUCTO_GENERO {
        string productoId PK, FK
        string generoId PK, FK
    }
    KEY_DIGITAL {
        string id PK
        string productoId FK
        string clave UK
        string estado
        datetime creadoEn
        string ordenId FK
        string ajusteInventarioId FK
    }
    CARRITO {
        string id PK
        string usuarioId FK, UK
        datetime creadoEn
        datetime actualizadoEn
    }
    ITEM_CARRITO {
        string carritoId PK, FK
        string productoId PK, FK
        int cantidad
    }
    ORDEN {
        string id PK
        string numero UK
        datetime fecha
        string estado
        string compradorNombre
        string compradorCorreo
        int totalCentavos
        string usuarioId FK
    }
    DETALLE_ORDEN {
        string id PK
        string ordenId FK
        string productoId FK
        string nombreProducto
        int precioUnitarioCentavos
        int cantidad
        int subtotalCentavos
    }
    METODO_PAGO {
        string id PK
        string usuarioId FK
        string nombre
        string tipo
        boolean activo
        datetime creadoEn
    }
    PAGO {
        string id PK
        string ordenId FK
        string metodoPagoId FK
        int importeCentavos
        datetime fecha
        string estado
        string motivoRechazo
    }
    RESENA {
        string id PK
        string usuarioId FK
        string productoId FK
        int calificacion
        string comentario
        datetime fecha
    }
    AJUSTE_INVENTARIO {
        string id PK
        datetime fecha
        int variacion
        string motivo
        string usuarioId FK
        string productoId FK
    }

    USUARIO ||--o| CARRITO : posee
    CARRITO ||--o{ ITEM_CARRITO : contiene
    PRODUCTO ||--o{ ITEM_CARRITO : se_agrega
    USUARIO ||--o{ ORDEN : realiza
    ORDEN ||--|{ DETALLE_ORDEN : resume
    PRODUCTO ||--o{ DETALLE_ORDEN : se_vende
    ORDEN ||--o{ PAGO : registra
    METODO_PAGO ||--o{ PAGO : procesa
    USUARIO ||--o{ METODO_PAGO : configura
    PRODUCTO ||--o{ IMAGEN_PRODUCTO : muestra
    PRODUCTO ||--o{ PRODUCTO_CATEGORIA : clasifica
    CATEGORIA ||--o{ PRODUCTO_CATEGORIA : agrupa
    PRODUCTO ||--o{ PRODUCTO_GENERO : etiqueta
    GENERO ||--o{ PRODUCTO_GENERO : agrupa
    PRODUCTO ||--o{ KEY_DIGITAL : inventaria
    ORDEN o|--o{ KEY_DIGITAL : asigna
    USUARIO ||--o{ RESENA : escribe
    PRODUCTO ||--o{ RESENA : recibe
    USUARIO ||--o{ AJUSTE_INVENTARIO : registra
    PRODUCTO ||--o{ AJUSTE_INVENTARIO : ajusta
    AJUSTE_INVENTARIO o|--o{ KEY_DIGITAL : audita
```
