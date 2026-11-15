import { Body, Controller, Delete, Get, Inject, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import type { UsuarioAutenticado } from '../auth/auth.types.js';
import { CartService } from './cart.service.js';
import { CarritoItemDto } from './dto/carrito-item.dto.js';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import {
    ApiFailureResponse,
    ApiSuccessResponse,
    ApiCarritoDto,
    ApiCarritoVacioDto,
} from '../http/swagger-contracts.js';

@Controller('cart')
@UseGuards(AuthGuard)
@ApiTags('Carrito')
@ApiBearerAuth()
export class CartController {
    constructor(private readonly cart: CartService) {}

    @Get()
    @ApiSuccessResponse(ApiCarritoDto)
    @ApiFailureResponse(401)
    obtener(@CurrentUser() usuario: UsuarioAutenticado) { return this.cart.obtener(usuario.id); }

    @Post('items')
    @ApiSuccessResponse(ApiCarritoDto, 201)
    @ApiFailureResponse(400)
    @ApiFailureResponse(401)
    @ApiFailureResponse(404)
    @ApiFailureResponse(409)
    agregar(@CurrentUser() usuario: UsuarioAutenticado, @Body() dto: CarritoItemDto) { return this.cart.agregar(usuario.id, dto); }

    @Patch('items/:productoId')
    @ApiSuccessResponse(ApiCarritoDto)
    @ApiFailureResponse(400)
    @ApiFailureResponse(401)
    @ApiFailureResponse(404)
    @ApiFailureResponse(409)
    actualizar(@CurrentUser() usuario: UsuarioAutenticado, @Param('productoId') productoId: string, @Body() dto: CarritoItemDto) {
        return this.cart.actualizar(usuario.id, productoId, dto);
    }

    @Delete('items/:productoId')
    @ApiSuccessResponse(ApiCarritoDto)
    @ApiFailureResponse(401)
    quitar(@CurrentUser() usuario: UsuarioAutenticado, @Param('productoId') productoId: string) { return this.cart.quitar(usuario.id, productoId); }

    @Delete()
    @ApiSuccessResponse(ApiCarritoVacioDto)
    @ApiFailureResponse(401)
    vaciar(@CurrentUser() usuario: UsuarioAutenticado) { return this.cart.vaciar(usuario.id); }
}
