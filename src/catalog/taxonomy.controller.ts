import { Body, Controller, Delete, Get, Inject, NotFoundException, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { AuthGuard } from '../auth/auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { TIENDA_REPOSITORY } from '../infra/tienda-repository.token.js';
import type { TiendaRepository } from '../dominio/tienda.repository.js';
import { NombreDto } from './dto/nombre.dto.js';

@Controller('categories')
export class CategoriesController {
    constructor(@Inject(TIENDA_REPOSITORY) private readonly repo: TiendaRepository) {}

    @Get()
    listar() { return this.repo.listarCategorias(); }

    @Post()
    @UseGuards(AuthGuard, RolesGuard)
    @Roles('ADMINISTRADOR')
    crear(@Body() dto: NombreDto) { return this.repo.guardarCategoria({ id: randomUUID(), nombre: dto.nombre.trim() }); }

    @Patch(':id')
    @UseGuards(AuthGuard, RolesGuard)
    @Roles('ADMINISTRADOR')
    async actualizar(@Param('id') id: string, @Body() dto: NombreDto) {
        if (!(await this.repo.buscarCategoriaPorId(id))) throw new NotFoundException(`No existe la categoría ${id}.`);
        return this.repo.actualizarCategoria({ id, nombre: dto.nombre.trim() });
    }

    @Delete(':id')
    @UseGuards(AuthGuard, RolesGuard)
    @Roles('ADMINISTRADOR')
    async eliminar(@Param('id') id: string): Promise<{ eliminado: true }> {
        if (!(await this.repo.buscarCategoriaPorId(id))) throw new NotFoundException(`No existe la categoría ${id}.`);
        await this.repo.eliminarCategoria(id);
        return { eliminado: true };
    }
}

@Controller('genres')
export class GenresController {
    constructor(@Inject(TIENDA_REPOSITORY) private readonly repo: TiendaRepository) {}

    @Get()
    listar() { return this.repo.listarGeneros(); }

    @Post()
    @UseGuards(AuthGuard, RolesGuard)
    @Roles('ADMINISTRADOR')
    crear(@Body() dto: NombreDto) { return this.repo.guardarGenero({ id: randomUUID(), nombre: dto.nombre.trim() }); }

    @Patch(':id')
    @UseGuards(AuthGuard, RolesGuard)
    @Roles('ADMINISTRADOR')
    async actualizar(@Param('id') id: string, @Body() dto: NombreDto) {
        if (!(await this.repo.buscarGeneroPorId(id))) throw new NotFoundException(`No existe el género ${id}.`);
        return this.repo.actualizarGenero({ id, nombre: dto.nombre.trim() });
    }

    @Delete(':id')
    @UseGuards(AuthGuard, RolesGuard)
    @Roles('ADMINISTRADOR')
    async eliminar(@Param('id') id: string): Promise<{ eliminado: true }> {
        if (!(await this.repo.buscarGeneroPorId(id))) throw new NotFoundException(`No existe el género ${id}.`);
        await this.repo.eliminarGenero(id);
        return { eliminado: true };
    }
}
