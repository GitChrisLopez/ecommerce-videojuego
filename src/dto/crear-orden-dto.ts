export interface CrearOrdenDto {
    usuarioId: string;
    metodoPagoId: string;
    items: {
        productoId: string;
        cantidad: number;
    }[];
}
