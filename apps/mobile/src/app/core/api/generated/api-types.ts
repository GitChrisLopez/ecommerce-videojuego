/* Generated from the service OpenAPI document. Do not edit by hand. */

export interface components {
  schemas: {
    "ApiErrorDto": {
    "code": string;
    "message": string;
    "details"?: Array<string> | {
    [key: string]: unknown;
};
};
    "ApiFailureEnvelopeDto": {
    "success": false;
    "error": components["schemas"]["ApiErrorDto"];
};
    "ApiSuccessEnvelopeDto": {
    "success": true;
    "data": Record<string, unknown>;
};
    "ApiUsuarioDto": {
    "id": string;
    "nombre": string;
    "correo": string;
    "telefono"?: string;
    "rol": "ADMINISTRADOR" | "CLIENTE";
};
    "ApiCredencialDto": {
    "accessToken": string;
    "tokenType": "Bearer";
    "expiresAt": string;
    "usuario": components["schemas"]["ApiUsuarioDto"];
};
    "RegistroDto": {
    "nombre": string;
    "correo": string;
    "telefono": string;
    "password": string;
};
    "InicioSesionDto": {
    "correo": string;
    "password": string;
};
    "ApiClasificacionEdadDto": {
    "sistema": string;
    "valor": string;
};
    "ApiProductoDto": {
    "id": string;
    "nombre": string;
    "descripcion": string;
    "precioCentavos": number;
    "umbralStockBajo": number;
    "activo": boolean;
    "imagenes": Array<string>;
    "clasificacionEdad": components["schemas"]["ApiClasificacionEdadDto"];
    "categoriaIds": Array<string>;
    "generoIds": Array<string>;
    "keysDisponibles": number;
};
    "ApiProductoCatalogoDto": {
    "elementos": Array<components["schemas"]["ApiProductoDto"]>;
    "total": number;
    "pagina": number;
    "limite": number;
};
    "ClasificacionEdadDto": {
    "sistema": string;
    "valor": string;
};
    "CrearProductoDto": {
    "nombre": string;
    "descripcion": string;
    "precioCentavos": number;
    "umbralStockBajo"?: number;
    "activo"?: boolean;
    "imagenes": Array<string>;
    "clasificacionEdad": components["schemas"]["ClasificacionEdadDto"];
    "categoriaIds": Array<string>;
    "generoIds": Array<string>;
};
    "ActualizarProductoDto": {
    "nombre"?: string;
    "descripcion"?: string;
    "precioCentavos"?: number;
    "umbralStockBajo"?: number;
    "activo"?: boolean;
    "imagenes"?: Array<string>;
    "clasificacionEdad"?: components["schemas"]["ClasificacionEdadDto"];
    "categoriaIds"?: Array<string>;
    "generoIds"?: Array<string>;
};
    "AjusteInventarioDto": {
    "productoId": string;
    "variacion": number;
    "motivo": "STOCK" | "MERMA" | "CORRECCION";
    "clavesNuevas"?: Array<string>;
};
    "ApiCategoriaDto": {
    "id": string;
    "nombre": string;
};
    "NombreDto": {
    "nombre": string;
};
    "ApiEliminadoDto": {
    "eliminado": true;
};
    "ApiGeneroDto": {
    "id": string;
    "nombre": string;
};
    "ApiCarritoItemDto": {
    "productoId": string;
    "nombre": string;
    "precioCentavos": number;
    "cantidad": number;
    "subtotalCentavos": number;
    "keysDisponibles": number;
};
    "ApiCarritoDto": {
    "id": string;
    "items": Array<components["schemas"]["ApiCarritoItemDto"]>;
    "subtotalCentavos": number;
};
    "CarritoItemDto": {
    "productoId": string;
    "cantidad": number;
};
    "ApiCarritoVacioDto": {
    "vacio": true;
};
    "ApiDetalleOrdenDto": {
    "productoId": string;
    "nombreProducto": string;
    "precioUnitarioCentavos": number;
    "cantidad": number;
    "subtotalCentavos": number;
};
    "ApiOrdenDto": {
    "id": string;
    "numero": string;
    "fecha": string;
    "estado": "PENDIENTE_PAGO" | "COMPLETADA" | "CANCELADA";
    "compradorNombre": string;
    "compradorCorreo": string;
    "totalCentavos": number;
    "detalles": Array<components["schemas"]["ApiDetalleOrdenDto"]>;
    "usuarioId": string;
};
    "ApiKeyDigitalDto": {
    "id": string;
    "productoId": string;
    "clave": string;
    "estado": "DISPONIBLE" | "VENDIDA" | "RETIRADA";
    "ordenId": Record<string, unknown> | null;
};
    "ApiOrdenDetalleDto": {
    "id": string;
    "numero": string;
    "fecha": string;
    "estado": "PENDIENTE_PAGO" | "COMPLETADA" | "CANCELADA";
    "compradorNombre": string;
    "compradorCorreo": string;
    "totalCentavos": number;
    "detalles": Array<components["schemas"]["ApiDetalleOrdenDto"]>;
    "usuarioId": string;
    "keys": Array<components["schemas"]["ApiKeyDigitalDto"]>;
};
    "ApiPagoDto": {
    "id": string;
    "ordenId": string;
    "metodoPagoId": string;
    "importeCentavos": number;
    "fecha": string;
    "estado": "APROBADO" | "RECHAZADO";
    "motivoRechazo": Record<string, unknown> | null;
};
    "ApiCheckoutDto": {
    "orden": components["schemas"]["ApiOrdenDto"];
    "pago": components["schemas"]["ApiPagoDto"];
    "keysAsignadas": Array<components["schemas"]["ApiKeyDigitalDto"]>;
};
    "CheckoutDto": {
    "metodoPagoId": string;
};
    "ApiMetodoPagoDto": {
    "id": string;
    "nombre": string;
    "tipo": "SIMULADO";
    "activo": boolean;
};
    "CrearMetodoPagoDto": {
    "nombre": string;
};
    "ActualizarMetodoPagoDto": {
    "nombre"?: string;
    "activo"?: boolean;
};
    "ApiResenaDto": {
    "id": string;
    "usuarioId": string;
    "productoId": string;
    "calificacion": number;
    "comentario": string;
    "fecha": string;
};
    "CrearResenaHttpDto": {
    "productoId": string;
    "calificacion": number;
    "comentario": string;
};
  };
}

export interface paths {
  "/": {
    get: {
  responses: {
    "200": Record<string, never>;
  };
};
  };
  "/auth/register": {
    post: {
  requestBody: { content: { "application/json": components["schemas"]["RegistroDto"] } };
  responses: {
    "201": { content: { "application/json": {
    "success": true;
    "data": components["schemas"]["ApiCredencialDto"];
} } };
    "400": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
    "409": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
  };
};
  };
  "/auth/login": {
    post: {
  requestBody: { content: { "application/json": components["schemas"]["InicioSesionDto"] } };
  responses: {
    "201": { content: { "application/json": {
    "success": true;
    "data": components["schemas"]["ApiCredencialDto"];
} } };
    "400": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
    "401": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
  };
};
  };
  "/users/me": {
    get: {
  responses: {
    "200": { content: { "application/json": {
    "success": true;
    "data": components["schemas"]["ApiUsuarioDto"];
} } };
    "401": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
  };
};
  };
  "/users": {
    get: {
  responses: {
    "200": { content: { "application/json": {
    "success": true;
    "data": Array<components["schemas"]["ApiUsuarioDto"]>;
} } };
    "401": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
    "403": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
  };
};
  };
  "/products": {
    get: {
  parameters: {
    query?: {
    "texto"?: string;
    "categoriaId"?: string;
    "generoId"?: string;
    "precioMinimoCentavos"?: number;
    "precioMaximoCentavos"?: number;
    "ordenarPor"?: "NOMBRE_ASC" | "PRECIO_ASC" | "PRECIO_DESC";
    "pagina"?: number;
    "limite"?: number;
  };
  };
  responses: {
    "200": { content: { "application/json": {
    "success": true;
    "data": components["schemas"]["ApiProductoCatalogoDto"];
} } };
    "400": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
  };
};
    post: {
  requestBody: { content: { "application/json": components["schemas"]["CrearProductoDto"] } };
  responses: {
    "201": { content: { "application/json": Record<string, unknown> } };
  };
};
  };
  "/products/admin": {
    get: {
  responses: {
    "200": { content: { "application/json": Array<Record<string, unknown>> } };
  };
};
  };
  "/products/{id}": {
    get: {
  parameters: {
    path?: {
    "id": string;
  };
  };
  responses: {
    "200": { content: { "application/json": {
    "success": true;
    "data": components["schemas"]["ApiProductoDto"];
} } };
    "404": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
  };
};
    patch: {
  parameters: {
    path?: {
    "id": string;
  };
  };
  requestBody: { content: { "application/json": components["schemas"]["ActualizarProductoDto"] } };
  responses: {
    "200": { content: { "application/json": Record<string, unknown> } };
  };
};
  };
  "/inventory/adjustments": {
    get: {
  parameters: {
    query?: {
    "productoId"?: string;
  };
  };
  responses: {
    "200": { content: { "application/json": Array<Record<string, unknown>> } };
  };
};
    post: {
  requestBody: { content: { "application/json": components["schemas"]["AjusteInventarioDto"] } };
  responses: {
    "201": { content: { "application/json": Record<string, unknown> } };
  };
};
  };
  "/categories": {
    get: {
  responses: {
    "200": { content: { "application/json": {
    "success": true;
    "data": Array<components["schemas"]["ApiCategoriaDto"]>;
} } };
  };
};
    post: {
  requestBody: { content: { "application/json": components["schemas"]["NombreDto"] } };
  responses: {
    "201": { content: { "application/json": {
    "success": true;
    "data": components["schemas"]["ApiCategoriaDto"];
} } };
    "400": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
    "401": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
    "403": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
  };
};
  };
  "/categories/{id}": {
    patch: {
  parameters: {
    path?: {
    "id": string;
  };
  };
  requestBody: { content: { "application/json": components["schemas"]["NombreDto"] } };
  responses: {
    "200": { content: { "application/json": {
    "success": true;
    "data": components["schemas"]["ApiCategoriaDto"];
} } };
    "400": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
    "401": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
    "403": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
    "404": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
  };
};
    delete: {
  parameters: {
    path?: {
    "id": string;
  };
  };
  responses: {
    "200": { content: { "application/json": {
    "success": true;
    "data": components["schemas"]["ApiEliminadoDto"];
} } };
    "401": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
    "403": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
    "404": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
  };
};
  };
  "/genres": {
    get: {
  responses: {
    "200": { content: { "application/json": {
    "success": true;
    "data": Array<components["schemas"]["ApiGeneroDto"]>;
} } };
  };
};
    post: {
  requestBody: { content: { "application/json": components["schemas"]["NombreDto"] } };
  responses: {
    "201": { content: { "application/json": {
    "success": true;
    "data": components["schemas"]["ApiGeneroDto"];
} } };
    "400": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
    "401": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
    "403": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
  };
};
  };
  "/genres/{id}": {
    patch: {
  parameters: {
    path?: {
    "id": string;
  };
  };
  requestBody: { content: { "application/json": components["schemas"]["NombreDto"] } };
  responses: {
    "200": { content: { "application/json": {
    "success": true;
    "data": components["schemas"]["ApiGeneroDto"];
} } };
    "400": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
    "401": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
    "403": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
    "404": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
  };
};
    delete: {
  parameters: {
    path?: {
    "id": string;
  };
  };
  responses: {
    "200": { content: { "application/json": {
    "success": true;
    "data": components["schemas"]["ApiEliminadoDto"];
} } };
    "401": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
    "403": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
    "404": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
  };
};
  };
  "/cart": {
    get: {
  responses: {
    "200": { content: { "application/json": {
    "success": true;
    "data": components["schemas"]["ApiCarritoDto"];
} } };
    "401": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
  };
};
    delete: {
  responses: {
    "200": { content: { "application/json": {
    "success": true;
    "data": components["schemas"]["ApiCarritoVacioDto"];
} } };
    "401": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
  };
};
  };
  "/cart/items": {
    post: {
  requestBody: { content: { "application/json": components["schemas"]["CarritoItemDto"] } };
  responses: {
    "201": { content: { "application/json": {
    "success": true;
    "data": components["schemas"]["ApiCarritoDto"];
} } };
    "400": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
    "401": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
    "404": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
    "409": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
  };
};
  };
  "/cart/items/{productoId}": {
    patch: {
  parameters: {
    path?: {
    "productoId": string;
  };
  };
  requestBody: { content: { "application/json": components["schemas"]["CarritoItemDto"] } };
  responses: {
    "200": { content: { "application/json": {
    "success": true;
    "data": components["schemas"]["ApiCarritoDto"];
} } };
    "400": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
    "401": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
    "404": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
    "409": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
  };
};
    delete: {
  parameters: {
    path?: {
    "productoId": string;
  };
  };
  responses: {
    "200": { content: { "application/json": {
    "success": true;
    "data": components["schemas"]["ApiCarritoDto"];
} } };
    "401": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
  };
};
  };
  "/orders": {
    get: {
  parameters: {
    query?: {
    "estado"?: "PENDIENTE_PAGO" | "COMPLETADA" | "CANCELADA";
    "desde"?: string;
    "hasta"?: string;
    "correoCliente"?: string;
  };
  };
  responses: {
    "200": { content: { "application/json": {
    "success": true;
    "data": Array<components["schemas"]["ApiOrdenDto"]>;
} } };
    "401": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
  };
};
    post: {
  requestBody: { content: { "application/json": components["schemas"]["CheckoutDto"] } };
  responses: {
    "201": { content: { "application/json": {
    "success": true;
    "data": components["schemas"]["ApiCheckoutDto"];
} } };
    "400": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
    "401": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
    "409": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
  };
};
  };
  "/orders/{id}": {
    get: {
  parameters: {
    path?: {
    "id": string;
  };
  };
  responses: {
    "200": { content: { "application/json": {
    "success": true;
    "data": components["schemas"]["ApiOrdenDetalleDto"];
} } };
    "401": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
    "403": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
    "404": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
  };
};
  };
  "/payment-methods": {
    get: {
  responses: {
    "200": { content: { "application/json": {
    "success": true;
    "data": Array<components["schemas"]["ApiMetodoPagoDto"]>;
} } };
    "401": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
  };
};
    post: {
  requestBody: { content: { "application/json": components["schemas"]["CrearMetodoPagoDto"] } };
  responses: {
    "201": { content: { "application/json": {
    "success": true;
    "data": components["schemas"]["ApiMetodoPagoDto"];
} } };
    "400": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
    "401": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
  };
};
  };
  "/payment-methods/{id}": {
    patch: {
  parameters: {
    path?: {
    "id": string;
  };
  };
  requestBody: { content: { "application/json": components["schemas"]["ActualizarMetodoPagoDto"] } };
  responses: {
    "200": { content: { "application/json": {
    "success": true;
    "data": components["schemas"]["ApiMetodoPagoDto"];
} } };
    "400": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
    "401": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
    "403": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
    "404": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
  };
};
  };
  "/payments": {
    get: {
  responses: {
    "200": { content: { "application/json": {
    "success": true;
    "data": Array<components["schemas"]["ApiPagoDto"]>;
} } };
    "401": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
  };
};
  };
  "/reviews": {
    get: {
  parameters: {
    query?: {
    "productoId": string;
  };
  };
  responses: {
    "200": { content: { "application/json": {
    "success": true;
    "data": Array<components["schemas"]["ApiResenaDto"]>;
} } };
    "400": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
  };
};
    post: {
  requestBody: { content: { "application/json": components["schemas"]["CrearResenaHttpDto"] } };
  responses: {
    "201": { content: { "application/json": {
    "success": true;
    "data": components["schemas"]["ApiResenaDto"];
} } };
    "400": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
    "401": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
    "404": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
    "409": { content: { "application/json": components["schemas"]["ApiFailureEnvelopeDto"] } };
  };
};
  };
  "/admin/summary": {
    get: {
  parameters: {
    query?: {
    "desde"?: string;
    "hasta"?: string;
  };
  };
  responses: {
    "200": { content: { "application/json": Record<string, unknown> } };
  };
};
  };
}
