import { Controller, Get, Inject, NotFoundException, Param, Post, Query, UseGuards, Body, ForbiddenException } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import type { UsuarioAutenticado } from '../auth/auth.types.js';
import { CheckoutService } from '../checkout.service.js';
import { TIENDA_REPOSITORY } from '../dominio/tienda.repository.js';
import type { TiendaRepository } from '../dominio/tienda.repository.js';
import { CartService } from './cart.service.js';
import { CheckoutDto } from './dto/checkout.dto.js';
import { OrdenQueryDto } from './dto/orden-query.dto.js';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
    ApiFailureResponse,
    ApiSuccessArrayResponse,
    ApiSuccessResponse,
    ApiCheckoutDto,
    ApiOrdenDetalleDto,
    ApiOrdenDto,
} from '../http/swagger-contracts.js';

@Controller('orders')
@UseGuards(AuthGuard)
@ApiTags('Órdenes')
@ApiBearerAuth()
export class OrdersController {
    constructor(
        private readonly checkoutService: CheckoutService,
        private readonly cart: CartService,
        @Inject(TIENDA_REPOSITORY) private readonly repo: TiendaRepository,
    ) {}

    @Get()
    @ApiSuccessArrayResponse(ApiOrdenDto)
    @ApiFailureResponse(401)
    async listar(@CurrentUser() usuario: UsuarioAutenticado, @Query() query: OrdenQueryDto) {
        const admin = usuario.rol === 'ADMINISTRADOR';
        return this.repo.listarOrdenes({
            ...(admin ? {} : { usuarioId: usuario.id }),
            ...(query.estado ? { estado: query.estado } : {}),
            ...(query.desde ? { desde: new Date(query.desde) } : {}),
            ...(query.hasta ? { hasta: new Date(query.hasta) } : {}),
            ...(admin && query.correoCliente ? { correoCliente: query.correoCliente } : {}),
        });
    }

    @Get(':id')
    @ApiSuccessResponse(ApiOrdenDetalleDto)
    @ApiFailureResponse(401)
    @ApiFailureResponse(403)
    @ApiFailureResponse(404)
    async detalle(@CurrentUser() usuario: UsuarioAutenticado, @Param('id') id: string) {
        const orden = await this.repo.buscarOrdenPorId(id);
        if (!orden) throw new NotFoundException('No se encontró la orden solicitada.');
        if (usuario.rol !== 'ADMINISTRADOR' && orden.usuarioId !== usuario.id) throw new ForbiddenException('No puedes consultar esta orden.');
        return { ...orden, keys: await this.repo.listarKeysPorOrden(orden.id) };
    }

    @Post()
    @ApiSuccessResponse(ApiCheckoutDto, 201)
    @ApiFailureResponse(400)
    @ApiFailureResponse(401)
    @ApiFailureResponse(409)
    async checkout(@CurrentUser() usuario: UsuarioAutenticado, @Body() dto: CheckoutDto) {
        const carrito = await this.repo.obtenerCarrito(usuario.id);
        const resultado = await this.checkoutService.procesarCompra({
            usuarioId: usuario.id,
            metodoPagoId: dto.metodoPagoId,
            items: carrito.items,
        });
        await this.repo.vaciarCarrito(usuario.id);
        return resultado;
    }
}
