export interface CrearOrdenDto {
    usuarioId: string;
    direccionEnvio: string;
    contactoEnvio: string;
    destinatario: string;
    items: {
        productoId: string;
        cantidad: number;
    }[];
}