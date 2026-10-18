import { CallHandler, ExecutionContext, Injectable, Logger, NestInterceptor } from '@nestjs/common';
import { HttpException } from '@nestjs/common';
import { performance } from 'node:perf_hooks';
import { catchError, Observable, tap, throwError } from 'rxjs';

interface RequestInfo {
    method: string;
    path?: string;
    url: string;
    route?: { path?: string };
}

interface ResponseInfo {
    statusCode: number;
}

@Injectable()
export class RequestLoggingInterceptor implements NestInterceptor {
    private readonly logger = new Logger('HTTP');

    intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
        const inicio = performance.now();
        const request = context.switchToHttp().getRequest<RequestInfo>();
        const response = context.switchToHttp().getResponse<ResponseInfo>();
        const ruta = request.route?.path ?? request.path ?? request.url.split('?')[0] ?? '/';
        let registrado = false;
        const registrar = (status: number) => {
            if (registrado) return;
            registrado = true;
            const duracion = Math.max(0, performance.now() - inicio).toFixed(2);
            this.logger.log(`${request.method} ${ruta} ${status} ${duracion}ms`);
        };

        return next.handle().pipe(
            tap({ next: () => registrar(response.statusCode || 200) }),
            catchError((error: unknown) => {
                registrar(error instanceof HttpException ? error.getStatus() : 500);
                return throwError(() => error);
            }),
        );
    }
}
