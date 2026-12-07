import { CanActivate, ExecutionContext, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import jwt from 'jsonwebtoken';
import { TIENDA_REPOSITORY } from '../dominio/tienda.repository.js';
import type { TiendaRepository } from '../dominio/tienda.repository.js';
import type { UsuarioAutenticado } from './auth.types.js';

interface SolicitudConUsuario {
    headers: Record<string, string | undefined>;
    user?: UsuarioAutenticado;
}

@Injectable()
export class AuthGuard implements CanActivate {
    constructor(
        @Inject(TIENDA_REPOSITORY) private readonly repo: TiendaRepository,
        private readonly config: ConfigService,
    ) {}

    async canActivate(context: ExecutionContext): Promise<boolean> {
        const solicitud = context.switchToHttp().getRequest<SolicitudConUsuario>();
        const encabezado = solicitud.headers.authorization;
        const coincidencia = encabezado?.match(/^Bearer\s+(.+)$/i);
        if (!coincidencia) throw new UnauthorizedException('Se requiere una credencial Bearer válida.');

        let usuarioId: string;
        try {
            const payload = jwt.verify(coincidencia[1]!, this.config.getOrThrow<string>('JWT_SECRET'), { algorithms: ['HS256'] });
            if (typeof payload === 'string' || typeof payload.sub !== 'string') throw new Error('Token sin identificador de usuario.');
            usuarioId = payload.sub;
        } catch {
            throw new UnauthorizedException('La credencial no es válida o expiró.');
        }
        const usuario = await this.repo.buscarUsuarioPorId(usuarioId);
        if (!usuario) throw new UnauthorizedException('La cuenta de la credencial ya no existe.');
        solicitud.user = { id: usuario.id, correo: usuario.correo, nombre: usuario.nombre, rol: usuario.rol };
        return true;
    }
}
