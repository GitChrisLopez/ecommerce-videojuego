import { Inject, Injectable } from '@nestjs/common';
import type { ProcesadorPago } from './dominio/procesador-pago.js';
import { TIENDA_REPOSITORY } from './dominio/tienda.repository.js';
import { PROCESADOR_PAGO } from './dominio/procesador-pago.js';
import type { NuevaOrden, NuevoPago, TiendaRepository } from './dominio/tienda.repository.js';
import type { Resena } from './dominio/entidades.js';
import {
    CalificacionInvalidaError,
    CantidadInvalidaError,
    CarritoVacioError,
    CompraRequeridaParaResenarError,
    MetodoPagoNoDisponibleError,
    PagoRechazadoError,
    ProductoInactivoError,
    ProductoNoEncontradoError,
    StockInsuficienteError,
    UsuarioNoAutorizadoError,
    UsuarioNoEncontradoError,
} from './dominio/errores.js';
import type { CrearOrdenDto } from './dto/crear-orden-dto.js';
import type { CrearResenaDto } from './dto/crear-resena-dto.js';

@Injectable()
export class CheckoutService {
    private siguienteNumeroOrden = 1;

    constructor(
        @Inject(TIENDA_REPOSITORY) private readonly repo: TiendaRepository,
        @Inject(PROCESADOR_PAGO) private readonly procesadorPago: ProcesadorPago,
    ) {}

    async procesarCompra(dto: CrearOrdenDto) {
        if (!dto.items || dto.items.length === 0) {
            throw new CarritoVacioError();
        }

        const usuario = await this.repo.buscarUsuarioPorId(dto.usuarioId);
        if (!usuario) {
            throw new UsuarioNoEncontradoError(dto.usuarioId);
        }
        if (usuario.rol !== 'CLIENTE') {
            throw new UsuarioNoAutorizadoError(usuario.id);
        }

        const metodoPago = await this.repo.buscarMetodoPagoPorId(dto.metodoPagoId);
        if (!metodoPago || !metodoPago.activo || metodoPago.usuarioId !== usuario.id) {
            throw new MetodoPagoNoDisponibleError(dto.metodoPagoId);
        }

        const cantidades = new Map<string, number>();
        for (const item of dto.items) {
            if (!Number.isInteger(item.cantidad) || item.cantidad <= 0) {
                throw new CantidadInvalidaError(item.cantidad);
            }
            cantidades.set(item.productoId, (cantidades.get(item.productoId) ?? 0) + item.cantidad);
        }

        let totalCentavos = 0;
        const detalles: NuevaOrden['detalles'] = [];

        for (const [productoId, cantidad] of cantidades) {
            const producto = await this.repo.buscarProductoPorId(productoId);
            if (!producto) {
                throw new ProductoNoEncontradoError(productoId);
            }
            if (!producto.activo) {
                throw new ProductoInactivoError(producto.id);
            }

            const keysDisponibles = await this.repo.contarKeysDisponibles(producto.id);
            if (keysDisponibles < cantidad) {
                throw new StockInsuficienteError(producto.id, keysDisponibles);
            }

            const subtotalCentavos = producto.precioCentavos * cantidad;
            totalCentavos += subtotalCentavos;
            detalles.push({
                productoId: producto.id,
                nombreProducto: producto.nombre,
                precioUnitarioCentavos: producto.precioCentavos,
                cantidad,
                subtotalCentavos,
            });
        }

        const respuestaPago = await this.procesadorPago.procesar({
            metodoPago,
            importeCentavos: totalCentavos,
        });
        const fecha = new Date();
        const pago: NuevoPago = {
            metodoPagoId: metodoPago.id,
            importeCentavos: totalCentavos,
            fecha,
            estado: respuestaPago.estado,
            motivoRechazo: respuestaPago.estado === 'RECHAZADO' ? respuestaPago.motivo : null,
        };
        const orden: NuevaOrden = {
            numero: `ORD-${Date.now()}-${this.siguienteNumeroOrden++}`,
            fecha,
            estado: respuestaPago.estado === 'APROBADO' ? 'COMPLETADA' : 'CANCELADA',
            compradorNombre: usuario.nombre,
            compradorCorreo: usuario.correo,
            totalCentavos,
            detalles,
            usuarioId: usuario.id,
        };

        const resultado = await this.repo.guardarResultadoCheckout(orden, pago);
        if (resultado.pago.estado === 'RECHAZADO') {
            throw new PagoRechazadoError(resultado.pago.motivoRechazo ?? 'Motivo no especificado');
        }
        return resultado;
    }

    async crearResena(dto: CrearResenaDto): Promise<Resena> {
        const usuario = await this.repo.buscarUsuarioPorId(dto.usuarioId);
        if (!usuario) {
            throw new UsuarioNoEncontradoError(dto.usuarioId);
        }
        const producto = await this.repo.buscarProductoPorId(dto.productoId);
        if (!producto) {
            throw new ProductoNoEncontradoError(dto.productoId);
        }
        if (!Number.isInteger(dto.calificacion) || dto.calificacion < 1 || dto.calificacion > 5) {
            throw new CalificacionInvalidaError(dto.calificacion);
        }
        if (!(await this.repo.usuarioComproProducto(usuario.id, producto.id))) {
            throw new CompraRequeridaParaResenarError(usuario.id, producto.id);
        }

        return this.repo.guardarResena({
            usuarioId: usuario.id,
            productoId: producto.id,
            calificacion: dto.calificacion,
            comentario: dto.comentario,
            fecha: new Date(),
        });
    }
}
