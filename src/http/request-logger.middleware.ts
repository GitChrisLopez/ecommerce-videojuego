import { Logger } from '@nestjs/common';
import { performance } from 'node:perf_hooks';

interface RequestWithPath {
    method: string;
    url: string;
    path?: string;
    route?: { path?: string };
}

interface ResponseWithFinish {
    statusCode: number;
    on(event: 'finish', listener: () => void): void;
}

const logger = new Logger('HTTP');

export function requestLogger(request: RequestWithPath, response: ResponseWithFinish, next: () => void): void {
    const inicio = performance.now();
    response.on('finish', () => {
        const ruta = request.route?.path ?? request.path ?? request.url.split('?')[0] ?? '/';
        const duracion = Math.max(0, performance.now() - inicio).toFixed(2);
        logger.log(`${request.method} ${ruta} ${response.statusCode} ${duracion}ms`);
    });
    next();
}
