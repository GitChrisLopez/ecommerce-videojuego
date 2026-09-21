export interface crearOrdenDto {
    usuarioId: string;
    direccionEnvio: string;
    contactoEnvio: string;
    destinatario: string;
    items: {
        productoId: string;
        cantidad: number;
    }[];
}