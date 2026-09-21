import {producto, usuario, orden,} from './entidades';
export type nuevaOrden = Omit<orden, 'id' >;
export interface tiendaRepository {
    buscarUsuarioPorId(id: string): Promise<usuario | null>;
    buscarProductoPorId(id: string): Promise<producto | null>;
    actualizarProducto(producto: producto): Promise<producto>;
    guardarOrden(orden: nuevaOrden): Promise<orden>;
    guardarItem(item: producto): Promise<void>;
}
