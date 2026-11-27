import {
    ArgumentsHost,
    Catch,
    ExceptionFilter,
    HttpException,
    HttpStatus,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import type { ApiFailure } from './api-response.js';

const erroresDeNegocio = new Set([
    'ProductoInactivoError',
    'StockInsuficienteError',
    'CarritoVacioError',
    'MetodoPagoNoDisponibleError',
    'PagoRechazadoError',
    'CompraRequeridaParaResenarError',
    'CantidadInvalidaError',
]);
const erroresNoEncontrados = new Set(['UsuarioNoEncontradoError', 'ProductoNoEncontradoError']);

function esObjeto(valor: unknown): valor is Record<string, unknown> {
    return typeof valor === 'object' && valor !== null;
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
    constructor(private readonly adapterHost: HttpAdapterHost) {}

    catch(exception: unknown, host: ArgumentsHost): void {
        let status = HttpStatus.INTERNAL_SERVER_ERROR;
        let code = 'INTERNAL_SERVER_ERROR';
        let message = 'Ocurrió un error inesperado.';
        let details: unknown;

        if (exception instanceof HttpException) {
            status = exception.getStatus();
            const body = exception.getResponse();
            if (typeof body === 'string') message = body;
            else if (esObjeto(body)) {
                const text = body.message;
                if (typeof text === 'string') message = text;
                else if (Array.isArray(text)) {
                    message = 'La solicitud no cumple las validaciones.';
                    details = text;
                }
            }
        } else if (esObjeto(exception)) {
            const nombre = exception.name;
            const ormCode = exception.code;
            if (nombre === 'MulterError') {
                status = exception.code === 'LIMIT_FILE_SIZE' ? HttpStatus.PAYLOAD_TOO_LARGE : HttpStatus.BAD_REQUEST;
                code = status === HttpStatus.PAYLOAD_TOO_LARGE ? 'PAYLOAD_TOO_LARGE' : 'BAD_REQUEST';
                message = status === HttpStatus.PAYLOAD_TOO_LARGE
                    ? 'La imagen supera el límite de 5 MB.'
                    : 'No se pudo procesar el archivo. Revisa el formato y vuelve a intentarlo.';
            } else if (typeof nombre === 'string' && erroresDeNegocio.has(nombre)) {
                status = HttpStatus.CONFLICT;
                code = 'BUSINESS_RULE_CONFLICT';
                if (exception.message && typeof exception.message === 'string') message = exception.message;
            } else if (typeof nombre === 'string' && erroresNoEncontrados.has(nombre)) {
                status = HttpStatus.NOT_FOUND;
                code = 'RESOURCE_NOT_FOUND';
                if (exception.message && typeof exception.message === 'string') message = exception.message;
            } else if (nombre === 'UsuarioNoAutorizadoError') {
                status = HttpStatus.FORBIDDEN;
                code = 'FORBIDDEN';
                if (exception.message && typeof exception.message === 'string') message = exception.message;
            } else if (ormCode === 'P2002' || ormCode === 'P2003') {
                status = HttpStatus.CONFLICT;
                code = 'BUSINESS_RULE_CONFLICT';
                message = 'El recurso entra en conflicto con información existente.';
            } else if (ormCode === 'P2025') {
                status = HttpStatus.NOT_FOUND;
                code = 'RESOURCE_NOT_FOUND';
                message = 'No se encontró el recurso solicitado.';
            }
        }

        if (code === 'INTERNAL_SERVER_ERROR') {
            code = status === 400 ? 'BAD_REQUEST'
                : status === 401 ? 'UNAUTHORIZED'
                    : status === 403 ? 'FORBIDDEN'
                        : status === 404 ? 'RESOURCE_NOT_FOUND'
                            : status === 409 ? 'BUSINESS_RULE_CONFLICT'
                                : status === 429 ? 'TOO_MANY_REQUESTS'
                                    : status < 500 ? 'HTTP_ERROR' : code;
        }

        const response: ApiFailure = {
            success: false,
            error: {
                code,
                message,
                ...(details === undefined ? {} : { details }),
            },
        };
        const http = host.switchToHttp();
        this.adapterHost.httpAdapter.reply(http.getResponse(), response, status);
    }
}
