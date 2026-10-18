import type {
    ProcesadorPago,
    ResultadoProcesamientoPago,
    SolicitudPago,
} from '../dominio/procesador-pago.js';

export class ProcesadorPagoSimulado implements ProcesadorPago {
    private siguienteResultado: ResultadoProcesamientoPago | null = null;

    rechazarSiguiente(motivo: string): void {
        this.siguienteResultado = { estado: 'RECHAZADO', motivo };
    }

    async procesar(_solicitud: SolicitudPago): Promise<ResultadoProcesamientoPago> {
        const resultado = this.siguienteResultado ?? { estado: 'APROBADO' as const };
        this.siguienteResultado = null;
        return resultado;
    }
}
