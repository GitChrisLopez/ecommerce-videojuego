import { Controller, Get, Inject, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { TIENDA_REPOSITORY } from '../dominio/tienda.repository.js';
import type { TiendaRepository } from '../dominio/tienda.repository.js';
import { ResumenQueryDto } from './dto/resumen-query.dto.js';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@Controller('admin')
@UseGuards(AuthGuard, RolesGuard)
@Roles('ADMINISTRADOR')
@ApiTags('Administración')
@ApiBearerAuth()
export class AdminController {
    constructor(@Inject(TIENDA_REPOSITORY) private readonly repo: TiendaRepository) {}

    @Get('summary')
    resumen(@Query() query: ResumenQueryDto) {
        const hasta = query.hasta ? new Date(query.hasta) : new Date();
        const desde = query.desde ? new Date(query.desde) : new Date(hasta.getTime() - 30 * 24 * 60 * 60 * 1000);
        return this.repo.obtenerResumenAdmin(desde, hasta);
    }
}
