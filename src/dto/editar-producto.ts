export interface EditarProductoDto {
    id: string;
    nombre?: string;
    descripcion?: string;
    precioCentavos?: number;
    stock?: number;
    umbralStockBajo?: number;
    activo?: boolean;
    imagenes?: string[];
    key?: string;
    categoriaId?: string;
}