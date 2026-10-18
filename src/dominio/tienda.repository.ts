import type {
    Categoria,
    Carrito,
    FiltrosCatalogo,
    FiltrosOrden,
    Genero,
    ListadoPaginado,
    KeyDigital,
    MetodoPago,
    NuevoAjusteInventario,
    Orden,
    Pago,
    Producto,
    ProductoCatalogo,
    ProductoCategoria,
    ProductoGenero,
    ResumenAdmin,
    Resena,
    ResultadoAjusteInventario,
    ResultadoCheckout,
    Usuario,
} from './entidades.js';

export type NuevaOrden = Omit<Orden, 'id'>;
export type NuevoPago = Omit<Pago, 'id' | 'ordenId'>;
export type NuevoUsuario = Omit<Usuario, 'id'>;
export type NuevaResena = Omit<Resena, 'id'>;

export interface TiendaRepository {
    crearUsuario(usuario: NuevoUsuario): Promise<Usuario>;
    buscarUsuarioPorCorreo(correo: string): Promise<Usuario | null>;
    buscarUsuarioPorId(id: string): Promise<Usuario | null>;
    listarUsuarios(): Promise<Usuario[]>;
    buscarProductoPorId(id: string): Promise<Producto | null>;
    listarCatalogo(filtros: FiltrosCatalogo): Promise<ListadoPaginado<ProductoCatalogo>>;
    listarProductos(): Promise<ProductoCatalogo[]>;
    buscarMetodoPagoPorId(id: string): Promise<MetodoPago | null>;
    listarMetodosPago(usuarioId?: string): Promise<MetodoPago[]>;
    actualizarProducto(producto: Producto): Promise<Producto>;
    guardarProducto(producto: Producto): Promise<Producto>;
    guardarKeyDigital(key: KeyDigital): Promise<KeyDigital>;
    contarKeysDisponibles(productoId: string): Promise<number>;
    listarKeysDisponibles(productoId: string): Promise<KeyDigital[]>;
    listarKeysPorOrden(ordenId: string): Promise<KeyDigital[]>;
    guardarMetodoPago(metodoPago: MetodoPago): Promise<MetodoPago>;
    actualizarMetodoPago(metodoPago: MetodoPago): Promise<MetodoPago>;
    guardarResultadoCheckout(orden: NuevaOrden, pago: NuevoPago): Promise<ResultadoCheckout>;
    buscarOrdenPorId(id: string): Promise<Orden | null>;
    listarOrdenes(filtros?: FiltrosOrden): Promise<Orden[]>;
    obtenerCarrito(usuarioId: string): Promise<Carrito>;
    guardarCarrito(carrito: Carrito): Promise<Carrito>;
    vaciarCarrito(usuarioId: string): Promise<void>;
    listarPagos(usuarioId?: string): Promise<Pago[]>;
    usuarioComproProducto(usuarioId: string, productoId: string): Promise<boolean>;
    guardarResena(resena: NuevaResena): Promise<Resena>;
    listarResenas(productoId?: string, usuarioId?: string): Promise<Resena[]>;
    guardarCategoria(categoria: Categoria): Promise<Categoria>;
    actualizarCategoria(categoria: Categoria): Promise<Categoria>;
    eliminarCategoria(id: string): Promise<void>;
    buscarCategoriaPorId(id: string): Promise<Categoria | null>;
    listarCategorias(): Promise<Categoria[]>;
    guardarGenero(genero: Genero): Promise<Genero>;
    actualizarGenero(genero: Genero): Promise<Genero>;
    eliminarGenero(id: string): Promise<void>;
    buscarGeneroPorId(id: string): Promise<Genero | null>;
    listarGeneros(): Promise<Genero[]>;
    guardarRelacionesCatalogo(
        productoId: string,
        categoriaIds: string[],
        generoIds: string[],
    ): Promise<{ categorias: ProductoCategoria[]; generos: ProductoGenero[] }>;
    ajustarInventario(ajuste: NuevoAjusteInventario): Promise<ResultadoAjusteInventario>;
    listarAjustesInventario(productoId?: string): Promise<import('./entidades.js').AjusteInventario[]>;
    obtenerResumenAdmin(desde: Date, hasta: Date): Promise<ResumenAdmin>;
}

export const TIENDA_REPOSITORY = Symbol('TIENDA_REPOSITORY');
