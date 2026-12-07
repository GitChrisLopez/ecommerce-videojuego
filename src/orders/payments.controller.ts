import { Body, Controller, ForbiddenException, Get, Inject, NotFoundException, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { AuthGuard } from '../auth/auth.guard.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import type { UsuarioAutenticado } from '../auth/auth.types.js';
import { TIENDA_REPOSITORY } from '../dominio/tienda.repository.js';
import type { TiendaRepository } from '../dominio/tienda.repository.js';
import { ActualizarMetodoPagoDto, CrearMetodoPagoDto } from './dto/metodo-pago.dto.js';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ApiFailureResponse, ApiSuccessArrayResponse, ApiSuccessResponse, ApiMetodoPagoDto, ApiPagoDto } from '../http/swagger-contracts.js';

@Controller('payment-methods')
@UseGuards(AuthGuard)
@ApiTags('Métodos de pago')
@ApiBearerAuth()
export class PaymentMethodsController {
    constructor(@Inject(TIENDA_REPOSITORY) private readonly repo: TiendaRepository) {}

    @Get()
    @ApiSuccessArrayResponse(ApiMetodoPagoDto)
    @ApiFailureResponse(401)
    listar(@CurrentUser() usuario: UsuarioAutenticado) {
        return this.repo.listarMetodosPago(usuario.id);
    }

    @Post()
    @ApiSuccessResponse(ApiMetodoPagoDto, 201)
    @ApiFailureResponse(400)
    @ApiFailureResponse(401)
    crear(@CurrentUser() usuario: UsuarioAutenticado, @Body() dto: CrearMetodoPagoDto) {
        return this.repo.guardarMetodoPago({
            id: randomUUID(),
            usuarioId: usuario.id,
            nombre: dto.nombre.trim(),
            tipo: 'SIMULADO',
            activo: true,
        });
    }

    @Patch(':id')
    @ApiSuccessResponse(ApiMetodoPagoDto)
    @ApiFailureResponse(400)
    @ApiFailureResponse(401)
    @ApiFailureResponse(403)
    @ApiFailureResponse(404)
    async actualizar(@CurrentUser() usuario: UsuarioAutenticado, @Param('id') id: string, @Body() dto: ActualizarMetodoPagoDto) {
        const existente = await this.repo.buscarMetodoPagoPorId(id);
        if (!existente) throw new NotFoundException('No se encontró el método de pago.');
        if (existente.usuarioId !== usuario.id) throw new ForbiddenException('No puedes modificar este método de pago.');
        return this.repo.actualizarMetodoPago({
            ...existente,
            nombre: dto.nombre?.trim() ?? existente.nombre,
            activo: dto.activo ?? existente.activo,
        });
    }
}

@Controller('payments')
@UseGuards(AuthGuard)
@ApiTags('Pagos')
@ApiBearerAuth()
export class PaymentsController {
    constructor(@Inject(TIENDA_REPOSITORY) private readonly repo: TiendaRepository) {}

    @Get()
    @ApiSuccessArrayResponse(ApiPagoDto)
    @ApiFailureResponse(401)
    listar(@CurrentUser() usuario: UsuarioAutenticado) {
        return this.repo.listarPagos(usuario.rol === 'ADMINISTRADOR' ? undefined : usuario.id);
    }
}
