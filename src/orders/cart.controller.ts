import { Body, Controller, Delete, Get, Inject, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import type { UsuarioAutenticado } from '../auth/auth.types.js';
import { CartService } from './cart.service.js';
import { CarritoItemDto } from './dto/carrito-item.dto.js';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';

@Controller('cart')
@UseGuards(AuthGuard)
@ApiTags('Carrito')
@ApiBearerAuth()
export class CartController {
    constructor(private readonly cart: CartService) {}

    @Get()
    obtener(@CurrentUser() usuario: UsuarioAutenticado) { return this.cart.obtener(usuario.id); }

    @Post('items')
    agregar(@CurrentUser() usuario: UsuarioAutenticado, @Body() dto: CarritoItemDto) { return this.cart.agregar(usuario.id, dto); }

    @Patch('items/:productoId')
    actualizar(@CurrentUser() usuario: UsuarioAutenticado, @Param('productoId') productoId: string, @Body() dto: CarritoItemDto) {
        return this.cart.actualizar(usuario.id, productoId, dto);
    }

    @Delete('items/:productoId')
    quitar(@CurrentUser() usuario: UsuarioAutenticado, @Param('productoId') productoId: string) { return this.cart.quitar(usuario.id, productoId); }

    @Delete()
    vaciar(@CurrentUser() usuario: UsuarioAutenticado) { return this.cart.vaciar(usuario.id); }
}
