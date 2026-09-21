import { Producto, Usuario, Orden, BibliotecaItem} from './entidades';

export type nuevaOrden = Omit<Orden, 'id' >;

export interface TiendaRepository {
    buscarUsuarioPorId(id: string): Promise<Usuario | null>;
    buscarProductoPorId(id: string): Promise<Producto | null>;
    actualizarProducto(producto: Producto): Promise<Producto>;
    guardarOrden(orden: nuevaOrden): Promise<Orden>;
    guardarItemBiblioteca(item: BibliotecaItem): Promise<void>;
}
