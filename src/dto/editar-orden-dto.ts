export interface editarOrdenDto {
    ordenId: string;
    direccionEnvio?: string;
    contactoEnvio?: string;
    destinatario?: string;
    estado?: 'PENDIENTE' | 'PROCESANDO' | 'ENVIADO' | 'ENTREGADO' | 'CANCELADO';
}