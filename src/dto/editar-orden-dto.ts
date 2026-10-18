import type { EstadoOrden } from '../dominio/entidades.js';

export interface EditarOrdenDto {
    ordenId: string;
    estado?: EstadoOrden;
}
