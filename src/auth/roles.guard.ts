import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { UsuarioAutenticado } from './auth.types.js';
import { ROLES_METADATA } from './roles.decorator.js';

interface SolicitudConUsuario {
    user?: UsuarioAutenticado;
}

@Injectable()
export class RolesGuard implements CanActivate {
    constructor(private readonly reflector: Reflector) {}

    canActivate(context: ExecutionContext): boolean {
        const roles = this.reflector.getAllAndOverride<UsuarioAutenticado['rol'][]>(ROLES_METADATA, [
            context.getHandler(),
            context.getClass(),
        ]);
        if (!roles?.length) return true;
        const solicitud = context.switchToHttp().getRequest<SolicitudConUsuario>();
        if (!solicitud.user || !roles.includes(solicitud.user.rol)) {
            throw new ForbiddenException('Tu rol no permite realizar esta operación.');
        }
        return true;
    }
}
