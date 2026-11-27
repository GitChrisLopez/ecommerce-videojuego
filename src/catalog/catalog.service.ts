import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { Producto } from '../dominio/entidades.js';
import { TIENDA_REPOSITORY } from '../dominio/tienda.repository.js';
import type { TiendaRepository } from '../dominio/tienda.repository.js';
import type { AjusteInventarioDto } from './dto/ajuste-inventario.dto.js';
import type { CatalogoQueryDto } from './dto/catalogo-query.dto.js';
import type { ActualizarProductoDto, CrearProductoDto } from './dto/producto.dto.js';

@Injectable()
export class CatalogService {
    constructor(@Inject(TIENDA_REPOSITORY) private readonly repo: TiendaRepository) {}

    async catalogo(query: CatalogoQueryDto) {
        return this.repo.listarCatalogo({ ...query, soloDisponibles: true });
    }

    async detalle(id: string) {
        const producto = await this.repo.buscarProductoPorId(id);
        const disponible = producto ? await this.repo.contarKeysDisponibles(id) : 0;
        if (!producto || !producto.activo || disponible === 0) throw new NotFoundException('No se encontró el juego solicitado.');
        const catalogo = (await this.repo.listarProductos()).find((actual) => actual.id === id);
        return { ...catalogo, keysDisponibles: disponible };
    }

    async catalogoAdministrativo() {
        return this.repo.listarProductos();
    }

    async detalleAdministrativo(id: string) {
        const producto = await this.repo.buscarProductoPorId(id);
        if (!producto) throw new NotFoundException('No se encontró el juego solicitado.');
        return producto;
    }

    async crearProducto(dto: CrearProductoDto) {
        await this.validarTaxonomias(dto.categoriaIds, dto.generoIds);
        const producto: Producto = {
            id: randomUUID(),
            nombre: dto.nombre.trim(),
            descripcion: dto.descripcion.trim(),
            precioCentavos: dto.precioCentavos,
            umbralStockBajo: dto.umbralStockBajo ?? 1,
            activo: dto.activo ?? true,
            imagenes: dto.imagenes,
            clasificacionEdad: dto.clasificacionEdad,
        };
        await this.repo.guardarProducto(producto);
        await this.repo.guardarRelacionesCatalogo(producto.id, dto.categoriaIds, dto.generoIds);
        return this.repo.buscarProductoPorId(producto.id);
    }

    async actualizarProducto(id: string, dto: ActualizarProductoDto) {
        const actual = await this.repo.buscarProductoPorId(id);
        if (!actual) throw new NotFoundException('No se encontró el juego solicitado.');
        const catalogoActual = (await this.repo.listarProductos()).find((producto) => producto.id === id);
        const categoriaIds = dto.categoriaIds ?? catalogoActual?.categoriaIds ?? [];
        const generoIds = dto.generoIds ?? catalogoActual?.generoIds ?? [];
        await this.validarTaxonomias(categoriaIds, generoIds);
        const actualizado: Producto = {
            ...actual,
            nombre: dto.nombre?.trim() ?? actual.nombre,
            descripcion: dto.descripcion?.trim() ?? actual.descripcion,
            precioCentavos: dto.precioCentavos ?? actual.precioCentavos,
            umbralStockBajo: dto.umbralStockBajo ?? actual.umbralStockBajo,
            activo: dto.activo ?? actual.activo,
            imagenes: dto.imagenes ?? actual.imagenes,
            clasificacionEdad: dto.clasificacionEdad ?? actual.clasificacionEdad,
        };
        await this.repo.actualizarProducto(actualizado);
        if (dto.categoriaIds !== undefined || dto.generoIds !== undefined) await this.repo.guardarRelacionesCatalogo(id, categoriaIds, generoIds);
        return (await this.repo.listarProductos()).find((producto) => producto.id === id) ?? actualizado;
    }

    async ajustarInventario(usuarioId: string, dto: AjusteInventarioDto) {
        if (dto.variacion === 0) throw new BadRequestException('La variación de inventario no puede ser cero.');
        if (dto.variacion > 0 && (dto.clavesNuevas?.length ?? 0) !== dto.variacion) {
            throw new BadRequestException('Envía una key por cada unidad que agregas al inventario.');
        }
        if (dto.variacion < 0 && dto.clavesNuevas?.length) throw new BadRequestException('No se reciben keys cuando se retiran unidades.');
        if (!(await this.repo.buscarProductoPorId(dto.productoId))) throw new NotFoundException('No se encontró el juego solicitado.');
        return this.repo.ajustarInventario({
            productoId: dto.productoId,
            usuarioId,
            variacion: dto.variacion,
            motivo: dto.motivo,
            fecha: new Date(),
            ...(dto.clavesNuevas ? { clavesNuevas: dto.clavesNuevas } : {}),
        });
    }

    async ajustes(productoId?: string) {
        if (productoId && !(await this.repo.buscarProductoPorId(productoId))) throw new NotFoundException('No se encontró el juego solicitado.');
        return this.repo.listarAjustesInventario(productoId);
    }

    private async validarTaxonomias(categoriaIds: string[], generoIds: string[]): Promise<void> {
        const categorias = await Promise.all(categoriaIds.map((id) => this.repo.buscarCategoriaPorId(id)));
        if (categorias.some((categoria) => !categoria)) throw new BadRequestException('Una o más categorías no existen.');
        const generos = await Promise.all(generoIds.map((id) => this.repo.buscarGeneroPorId(id)));
        if (generos.some((genero) => !genero)) throw new BadRequestException('Uno o más géneros no existen.');
    }
}
