import { Body, Controller, Get, Inject, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import type { UsuarioAutenticado } from '../auth/auth.types.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { TIENDA_REPOSITORY } from '../infra/tienda-repository.token.js';
import type { TiendaRepository } from '../dominio/tienda.repository.js';
import { CatalogService } from './catalog.service.js';
import { AjusteInventarioDto } from './dto/ajuste-inventario.dto.js';
import { CatalogoQueryDto } from './dto/catalogo-query.dto.js';
import { ActualizarProductoDto, CrearProductoDto } from './dto/producto.dto.js';

@Controller('products')
export class ProductsController {
    constructor(
        private readonly catalog: CatalogService,
        @Inject(TIENDA_REPOSITORY) private readonly repo: TiendaRepository,
    ) {}

    @Get()
    listar(@Query() query: CatalogoQueryDto) {
        return this.catalog.catalogo(query);
    }

    @Get('admin')
    @UseGuards(AuthGuard, RolesGuard)
    @Roles('ADMINISTRADOR')
    listarAdministrativo() {
        return this.catalog.catalogoAdministrativo();
    }

    @Get(':id')
    detalle(@Param('id') id: string) {
        return this.catalog.detalle(id);
    }

    @Post()
    @UseGuards(AuthGuard, RolesGuard)
    @Roles('ADMINISTRADOR')
    crear(@Body() dto: CrearProductoDto) {
        return this.catalog.crearProducto(dto);
    }

    @Patch(':id')
    @UseGuards(AuthGuard, RolesGuard)
    @Roles('ADMINISTRADOR')
    actualizar(@Param('id') id: string, @Body() dto: ActualizarProductoDto) {
        return this.catalog.actualizarProducto(id, dto);
    }
}

@Controller('inventory')
@UseGuards(AuthGuard, RolesGuard)
@Roles('ADMINISTRADOR')
export class InventoryController {
    constructor(private readonly catalog: CatalogService) {}

    @Get('adjustments')
    listar(@Query('productoId') productoId?: string) {
        return this.catalog.ajustes(productoId);
    }

    @Post('adjustments')
    ajustar(@CurrentUser() usuario: UsuarioAutenticado, @Body() dto: AjusteInventarioDto) {
        return this.catalog.ajustarInventario(usuario.id, dto);
    }
}
