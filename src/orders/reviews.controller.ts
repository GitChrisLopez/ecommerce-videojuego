import { Body, Controller, Get, Inject, Post, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import type { UsuarioAutenticado } from '../auth/auth.types.js';
import { CheckoutService } from '../checkout.service.js';
import { TIENDA_REPOSITORY } from '../dominio/tienda.repository.js';
import type { TiendaRepository } from '../dominio/tienda.repository.js';
import { BuscarResenasQueryDto, CrearResenaHttpDto } from './dto/resena.dto.js';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { ApiFailureResponse, ApiSuccessArrayResponse, ApiSuccessResponse, ApiResenaDto } from '../http/swagger-contracts.js';

@Controller('reviews')
@ApiTags('Reseñas')
export class ReviewsController {
    constructor(
        private readonly checkout: CheckoutService,
        @Inject(TIENDA_REPOSITORY) private readonly repo: TiendaRepository,
    ) {}

    @Get()
    @ApiSuccessArrayResponse(ApiResenaDto)
    @ApiFailureResponse(400)
    listar(@Query() query: BuscarResenasQueryDto) {
        return this.repo.listarResenas(query.productoId);
    }

    @Post()
    @UseGuards(AuthGuard)
    @ApiBearerAuth()
    @ApiSuccessResponse(ApiResenaDto, 201)
    @ApiFailureResponse(400)
    @ApiFailureResponse(401)
    @ApiFailureResponse(404)
    @ApiFailureResponse(409)
    crear(@CurrentUser() usuario: UsuarioAutenticado, @Body() dto: CrearResenaHttpDto) {
        return this.checkout.crearResena({
            usuarioId: usuario.id,
            productoId: dto.productoId,
            calificacion: dto.calificacion,
            comentario: dto.comentario.trim(),
        });
    }
}
