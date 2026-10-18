import { Controller, Get, Inject, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import type { UsuarioAutenticado } from '../auth/auth.types.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { TIENDA_REPOSITORY } from '../dominio/tienda.repository.js';
import type { TiendaRepository } from '../dominio/tienda.repository.js';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@Controller('users')
@UseGuards(AuthGuard)
@ApiTags('Usuarios')
@ApiBearerAuth()
export class UsersController {
    constructor(@Inject(TIENDA_REPOSITORY) private readonly repo: TiendaRepository) {}

    @Get('me')
    perfil(@CurrentUser() usuario: UsuarioAutenticado): UsuarioAutenticado {
        return usuario;
    }

    @Get()
    @UseGuards(RolesGuard)
    @Roles('ADMINISTRADOR')
    async listar() {
        return (await this.repo.listarUsuarios()).map(({ id, nombre, correo, telefono, rol }) => ({ id, nombre, correo, telefono, rol }));
    }
}
