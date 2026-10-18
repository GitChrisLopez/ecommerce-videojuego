import type { MetodoPago } from './entidades.js';

export interface SolicitudPago {
    metodoPago: MetodoPago;
    importeCentavos: number;
}

export type ResultadoProcesamientoPago =
    | { estado: 'APROBADO' }
    | { estado: 'RECHAZADO'; motivo: string };

export interface ProcesadorPago {
    procesar(solicitud: SolicitudPago): Promise<ResultadoProcesamientoPago>;
}

export const PROCESADOR_PAGO = Symbol('PROCESADOR_PAGO');
