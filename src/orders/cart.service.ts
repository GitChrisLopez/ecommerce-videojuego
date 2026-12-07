import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { ProductoInactivoError, StockInsuficienteError } from '../dominio/errores.js';
import { TIENDA_REPOSITORY } from '../dominio/tienda.repository.js';
import type { TiendaRepository } from '../dominio/tienda.repository.js';
import type { CarritoItemDto } from './dto/carrito-item.dto.js';

@Injectable()
export class CartService {
    constructor(@Inject(TIENDA_REPOSITORY) private readonly repo: TiendaRepository) {}

    async obtener(usuarioId: string) {
        const carrito = await this.repo.obtenerCarrito(usuarioId);
        const items = await Promise.all(carrito.items.map(async (item) => {
            const producto = await this.repo.buscarProductoPorId(item.productoId);
            return producto ? {
                productoId: producto.id,
                nombre: producto.nombre,
                precioCentavos: producto.precioCentavos,
                cantidad: item.cantidad,
                subtotalCentavos: producto.precioCentavos * item.cantidad,
                keysDisponibles: await this.repo.contarKeysDisponibles(producto.id),
            } : null;
        }));
        const itemsValidos = items.filter((item) => item !== null);
        return {
            id: carrito.id,
            items: itemsValidos,
            subtotalCentavos: itemsValidos.reduce((total, item) => total + item.subtotalCentavos, 0),
        };
    }

    async agregar(usuarioId: string, dto: CarritoItemDto) {
        const carrito = await this.repo.obtenerCarrito(usuarioId);
        const actual = carrito.items.find((item) => item.productoId === dto.productoId);
        const cantidad = (actual?.cantidad ?? 0) + dto.cantidad;
        await this.validarProductoYStock(dto.productoId, cantidad);
        const items = actual
            ? carrito.items.map((item) => item.productoId === dto.productoId ? { ...item, cantidad } : item)
            : [...carrito.items, { productoId: dto.productoId, cantidad }];
        await this.repo.guardarCarrito({ ...carrito, items });
        return this.obtener(usuarioId);
    }

    async actualizar(usuarioId: string, productoId: string, dto: CarritoItemDto) {
        if (productoId !== dto.productoId) throw new NotFoundException('El producto de la ruta y el cuerpo no coinciden.');
        const carrito = await this.repo.obtenerCarrito(usuarioId);
        if (!carrito.items.some((item) => item.productoId === productoId)) throw new NotFoundException('El producto no está en el carrito.');
        await this.validarProductoYStock(productoId, dto.cantidad);
        await this.repo.guardarCarrito({ ...carrito, items: carrito.items.map((item) => item.productoId === productoId ? { ...item, cantidad: dto.cantidad } : item) });
        return this.obtener(usuarioId);
    }

    async quitar(usuarioId: string, productoId: string) {
        const carrito = await this.repo.obtenerCarrito(usuarioId);
        await this.repo.guardarCarrito({ ...carrito, items: carrito.items.filter((item) => item.productoId !== productoId) });
        return this.obtener(usuarioId);
    }

    async vaciar(usuarioId: string): Promise<{ vacio: true }> {
        await this.repo.vaciarCarrito(usuarioId);
        return { vacio: true };
    }

    private async validarProductoYStock(productoId: string, cantidad: number): Promise<void> {
        const producto = await this.repo.buscarProductoPorId(productoId);
        if (!producto) throw new NotFoundException('No se encontró el juego solicitado.');
        if (!producto.activo) throw new ProductoInactivoError(productoId);
        const disponibles = await this.repo.contarKeysDisponibles(productoId);
        if (cantidad > disponibles) throw new StockInsuficienteError(productoId, disponibles);
    }
}
