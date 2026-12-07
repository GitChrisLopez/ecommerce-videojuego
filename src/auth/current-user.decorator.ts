import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { UsuarioAutenticado } from './auth.types.js';

export const CurrentUser = createParamDecorator((_data: unknown, context: ExecutionContext): UsuarioAutenticado => {
    const solicitud = context.switchToHttp().getRequest<{ user: UsuarioAutenticado }>();
    return solicitud.user;
});
