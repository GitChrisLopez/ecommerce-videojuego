import type { ClasificacionEdad } from '../dominio/entidades.js';

export interface CrearProductoDto {
    nombre: string;
    descripcion: string;
    precioCentavos: number;
    umbralStockBajo: number;
    activo: boolean;
    imagenes: string[];
    categoriaIds: string[];
    generoIds: string[];
    clasificacionEdad: ClasificacionEdad;
}
