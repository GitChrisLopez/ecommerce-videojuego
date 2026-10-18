import type {
    Categoria,
    Genero,
    KeyDigital,
    MetodoPago,
    Orden,
    Pago,
    Producto,
    ProductoCategoria,
    ProductoGenero,
    Resena,
    ResultadoCheckout,
    Usuario,
} from './entidades.js';

export type NuevaOrden = Omit<Orden, 'id'>;
export type NuevoPago = Omit<Pago, 'id' | 'ordenId'>;

export interface TiendaRepository {
    buscarUsuarioPorId(id: string): Promise<Usuario | null>;
    buscarProductoPorId(id: string): Promise<Producto | null>;
    buscarMetodoPagoPorId(id: string): Promise<MetodoPago | null>;
    actualizarProducto(producto: Producto): Promise<Producto>;
    guardarProducto(producto: Producto): Promise<Producto>;
    guardarKeyDigital(key: KeyDigital): Promise<KeyDigital>;
    contarKeysDisponibles(productoId: string): Promise<number>;
    listarKeysDisponibles(productoId: string): Promise<KeyDigital[]>;
    listarKeysPorOrden(ordenId: string): Promise<KeyDigital[]>;
    guardarMetodoPago(metodoPago: MetodoPago): Promise<MetodoPago>;
    guardarResultadoCheckout(orden: NuevaOrden, pago: NuevoPago): Promise<ResultadoCheckout>;
    listarOrdenes(): Promise<Orden[]>;
    listarPagos(): Promise<Pago[]>;
    usuarioComproProducto(usuarioId: string, productoId: string): Promise<boolean>;
    guardarResena(resena: Omit<Resena, 'id'>): Promise<Resena>;
    listarResenas(): Promise<Resena[]>;
    guardarCategoria(categoria: Categoria): Promise<Categoria>;
    guardarGenero(genero: Genero): Promise<Genero>;
    guardarRelacionesCatalogo(
        productoId: string,
        categoriaIds: string[],
        generoIds: string[],
    ): Promise<{ categorias: ProductoCategoria[]; generos: ProductoGenero[] }>;
}
