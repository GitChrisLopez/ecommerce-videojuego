export interface EditarOrdenDto {
    ordenId: string;
    direccionEnvio?: string;
    contactoEnvio?: string;
    destinatario?: string;
    estado?: 'PENDIENTE' | 'PROCESANDO' | 'ENVIADO' | 'ENTREGADO' | 'CANCELADO';
}