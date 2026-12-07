import type { components, paths } from './generated/api-types';

type EnvelopeData<T> = T extends { data: infer Data } ? Data : never;

export type ApiFailure = components['schemas']['ApiFailureEnvelopeDto'];
export type UsuarioCliente = components['schemas']['ApiUsuarioDto'];
export type Credencial = EnvelopeData<paths['/auth/login']['post']['responses']['201']['content']['application/json']>;
export type RegistroCliente = components['schemas']['RegistroDto'];
export type InicioSesion = components['schemas']['InicioSesionDto'];
export type Producto = components['schemas']['ApiProductoDto'];
export type Catalogo = EnvelopeData<paths['/products']['get']['responses']['200']['content']['application/json']>;
export type Categoria = components['schemas']['ApiCategoriaDto'];
export type Genero = components['schemas']['ApiGeneroDto'];
export type Carrito = EnvelopeData<paths['/cart']['get']['responses']['200']['content']['application/json']>;
export type ItemCarrito = components['schemas']['CarritoItemDto'];
export type MetodoPago = components['schemas']['ApiMetodoPagoDto'];
export type Checkout = EnvelopeData<paths['/orders']['post']['responses']['201']['content']['application/json']>;
export type Orden = components['schemas']['ApiOrdenDto'];
export type OrdenDetalle = components['schemas']['ApiOrdenDetalleDto'];
export type Resena = components['schemas']['ApiResenaDto'];
export type CrearResena = components['schemas']['CrearResenaHttpDto'];

export type FiltrosCatalogo = NonNullable<paths['/products']['get']['parameters']['query']>;
