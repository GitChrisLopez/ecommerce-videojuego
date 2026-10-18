import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from './prisma.service.js';
import type {
    AjusteInventario,
    Carrito,
    Categoria,
    FiltrosCatalogo,
    FiltrosOrden,
    Genero,
    KeyDigital,
    ListadoPaginado,
    MetodoPago,
    NuevoAjusteInventario,
    Orden,
    Pago,
    Producto,
    ProductoCatalogo,
    ProductoCategoria,
    ProductoGenero,
    Resena,
    ResumenAdmin,
    ResultadoAjusteInventario,
    ResultadoCheckout,
    Usuario,
} from '../dominio/entidades.js';
import { StockInsuficienteError } from '../dominio/errores.js';
import type { NuevaOrden, NuevoPago, NuevaResena, NuevoUsuario, TiendaRepository } from '../dominio/tienda.repository.js';

const incluirProducto = {
    imagenes: { orderBy: { posicion: 'asc' as const } },
    categorias: true,
    generos: true,
    keys: { where: { estado: 'DISPONIBLE' }, select: { id: true } },
};

function mapProducto(row: Prisma.ProductoGetPayload<{ include: typeof incluirProducto }>): ProductoCatalogo {
    return {
        id: row.id,
        nombre: row.nombre,
        descripcion: row.descripcion,
        precioCentavos: row.precioCentavos,
        umbralStockBajo: row.umbralStockBajo,
        activo: row.activo,
        imagenes: row.imagenes.map((imagen) => imagen.url),
        clasificacionEdad: { sistema: row.clasificacionSistema, valor: row.clasificacionValor },
        categoriaIds: row.categorias.map((relacion) => relacion.categoriaId),
        generoIds: row.generos.map((relacion) => relacion.generoId),
        keysDisponibles: row.keys.length,
    };
}

function mapOrden(row: Prisma.OrdenGetPayload<{ include: { detalles: true } }>): Orden {
    return {
        id: row.id,
        numero: row.numero,
        fecha: row.fecha,
        estado: row.estado as Orden['estado'],
        compradorNombre: row.compradorNombre,
        compradorCorreo: row.compradorCorreo,
        totalCentavos: row.totalCentavos,
        usuarioId: row.usuarioId,
        detalles: row.detalles.map((detalle) => ({
            productoId: detalle.productoId,
            nombreProducto: detalle.nombreProducto,
            precioUnitarioCentavos: detalle.precioUnitarioCentavos,
            cantidad: detalle.cantidad,
            subtotalCentavos: detalle.subtotalCentavos,
        })),
    };
}

function mapMetodoPago(row: Awaited<ReturnType<PrismaService['metodoPago']['findUniqueOrThrow']>>): MetodoPago {
    return { ...row, tipo: row.tipo as MetodoPago['tipo'] };
}

function mapKeyDigital(row: Awaited<ReturnType<PrismaService['keyDigital']['findFirstOrThrow']>>): KeyDigital {
    return { ...row, estado: row.estado as KeyDigital['estado'] };
}

@Injectable()
export class TiendaPrismaRepository implements TiendaRepository {
    constructor(private readonly prisma: PrismaService) {}

    async crearUsuario(usuario: NuevoUsuario): Promise<Usuario> {
        const row = await this.prisma.usuario.create({ data: { ...usuario } });
        return { ...row, rol: row.rol as Usuario['rol'] };
    }

    async buscarUsuarioPorCorreo(correo: string): Promise<Usuario | null> {
        const row = await this.prisma.usuario.findUnique({ where: { correo } });
        return row ? { ...row, rol: row.rol as Usuario['rol'] } : null;
    }

    async buscarUsuarioPorId(id: string): Promise<Usuario | null> {
        const row = await this.prisma.usuario.findUnique({ where: { id } });
        return row ? { ...row, rol: row.rol as Usuario['rol'] } : null;
    }

    async listarUsuarios(): Promise<Usuario[]> {
        return (await this.prisma.usuario.findMany()).map((row) => ({ ...row, rol: row.rol as Usuario['rol'] }));
    }

    async buscarProductoPorId(id: string): Promise<Producto | null> {
        const row = await this.prisma.producto.findUnique({ where: { id }, include: incluirProducto });
        return row ? mapProducto(row) : null;
    }

    async listarCatalogo(filtros: FiltrosCatalogo): Promise<ListadoPaginado<ProductoCatalogo>> {
        const where: Prisma.ProductoWhereInput = {
            ...(filtros.incluirInactivos ? {} : { activo: true }),
            ...(filtros.soloDisponibles ? { keys: { some: { estado: 'DISPONIBLE' } } } : {}),
            ...(filtros.texto ? { OR: [
                { nombre: { contains: filtros.texto } },
                { descripcion: { contains: filtros.texto } },
            ] } : {}),
            ...(filtros.categoriaId ? { categorias: { some: { categoriaId: filtros.categoriaId } } } : {}),
            ...(filtros.generoId ? { generos: { some: { generoId: filtros.generoId } } } : {}),
            ...(filtros.precioMinimoCentavos !== undefined || filtros.precioMaximoCentavos !== undefined ? {
                precioCentavos: {
                    ...(filtros.precioMinimoCentavos !== undefined ? { gte: filtros.precioMinimoCentavos } : {}),
                    ...(filtros.precioMaximoCentavos !== undefined ? { lte: filtros.precioMaximoCentavos } : {}),
                },
            } : {}),
        };
        const pagina = Math.max(1, filtros.pagina ?? 1);
        const limite = Math.min(100, Math.max(1, filtros.limite ?? 20));
        const orderBy: Prisma.ProductoOrderByWithRelationInput = filtros.ordenarPor === 'PRECIO_ASC'
            ? { precioCentavos: 'asc' }
            : filtros.ordenarPor === 'PRECIO_DESC'
                ? { precioCentavos: 'desc' }
                : { nombre: 'asc' };
        const [rows, total] = await this.prisma.$transaction([
            this.prisma.producto.findMany({ where, include: incluirProducto, orderBy, skip: (pagina - 1) * limite, take: limite }),
            this.prisma.producto.count({ where }),
        ]);
        return { elementos: rows.map(mapProducto), total, pagina, limite };
    }

    async listarProductos(): Promise<ProductoCatalogo[]> {
        return (await this.prisma.producto.findMany({ include: incluirProducto, orderBy: { nombre: 'asc' } })).map(mapProducto);
    }

    async buscarMetodoPagoPorId(id: string): Promise<MetodoPago | null> {
        const row = await this.prisma.metodoPago.findUnique({ where: { id } });
        return row ? mapMetodoPago(row) : null;
    }

    async listarMetodosPago(usuarioId?: string): Promise<MetodoPago[]> {
        return (await this.prisma.metodoPago.findMany({ where: usuarioId ? { usuarioId } : {}, orderBy: { creadoEn: 'desc' } })).map(mapMetodoPago);
    }

    async actualizarProducto(producto: Producto): Promise<Producto> {
        const row = await this.prisma.$transaction(async (tx) => {
            const actualizado = await tx.producto.update({
                where: { id: producto.id },
                data: {
                    nombre: producto.nombre,
                    descripcion: producto.descripcion,
                    precioCentavos: producto.precioCentavos,
                    umbralStockBajo: producto.umbralStockBajo,
                    activo: producto.activo,
                    clasificacionSistema: producto.clasificacionEdad.sistema,
                    clasificacionValor: producto.clasificacionEdad.valor,
                },
            });
            await tx.imagenProducto.deleteMany({ where: { productoId: producto.id } });
            if (producto.imagenes.length) await tx.imagenProducto.createMany({ data: producto.imagenes.map((url, posicion) => ({ url, posicion, productoId: producto.id })) });
            return actualizado;
        });
        return { ...producto, id: row.id };
    }

    async guardarProducto(producto: Producto): Promise<Producto> {
        const row = await this.prisma.producto.create({
            data: {
                id: producto.id,
                nombre: producto.nombre,
                descripcion: producto.descripcion,
                precioCentavos: producto.precioCentavos,
                umbralStockBajo: producto.umbralStockBajo,
                activo: producto.activo,
                clasificacionSistema: producto.clasificacionEdad.sistema,
                clasificacionValor: producto.clasificacionEdad.valor,
                imagenes: { create: producto.imagenes.map((url, posicion) => ({ url, posicion })) },
            },
        });
        return { ...producto, id: row.id };
    }

    async guardarKeyDigital(key: KeyDigital): Promise<KeyDigital> {
        const row = await this.prisma.keyDigital.create({ data: {
            id: key.id,
            productoId: key.productoId,
            clave: key.clave,
            estado: key.estado,
            ordenId: key.ordenId,
            ajusteInventarioId: key.ajusteInventarioId ?? null,
        } });
        return mapKeyDigital(row);
    }

    async contarKeysDisponibles(productoId: string): Promise<number> {
        return this.prisma.keyDigital.count({ where: { productoId, estado: 'DISPONIBLE' } });
    }

    async listarKeysDisponibles(productoId: string): Promise<KeyDigital[]> {
        return (await this.prisma.keyDigital.findMany({ where: { productoId, estado: 'DISPONIBLE' }, orderBy: { creadoEn: 'asc' } })).map(mapKeyDigital);
    }

    async listarKeysPorOrden(ordenId: string): Promise<KeyDigital[]> {
        return (await this.prisma.keyDigital.findMany({ where: { ordenId, estado: 'VENDIDA' }, orderBy: { creadoEn: 'asc' } })).map(mapKeyDigital);
    }

    async guardarMetodoPago(metodoPago: MetodoPago): Promise<MetodoPago> {
        return mapMetodoPago(await this.prisma.metodoPago.create({ data: metodoPago }));
    }

    async actualizarMetodoPago(metodoPago: MetodoPago): Promise<MetodoPago> {
        return mapMetodoPago(await this.prisma.metodoPago.update({ where: { id: metodoPago.id }, data: { nombre: metodoPago.nombre, tipo: metodoPago.tipo, activo: metodoPago.activo } }));
    }

    async guardarResultadoCheckout(orden: NuevaOrden, pago: NuevoPago): Promise<ResultadoCheckout> {
        return this.prisma.$transaction(async (tx) => {
            const ordenRow = await tx.orden.create({
                data: {
                    numero: orden.numero,
                    fecha: orden.fecha,
                    estado: orden.estado,
                    compradorNombre: orden.compradorNombre,
                    compradorCorreo: orden.compradorCorreo,
                    totalCentavos: orden.totalCentavos,
                    usuarioId: orden.usuarioId,
                    detalles: { create: orden.detalles },
                },
                include: { detalles: true },
            });
            const pagoRow = await tx.pago.create({ data: { ...pago, ordenId: ordenRow.id } });
            const keysAsignadas: KeyDigital[] = [];
            if (pago.estado === 'APROBADO') {
                for (const detalle of orden.detalles) {
                    const disponibles = await tx.keyDigital.findMany({
                        where: { productoId: detalle.productoId, estado: 'DISPONIBLE' },
                        orderBy: { creadoEn: 'asc' },
                        take: detalle.cantidad,
                    });
                    if (disponibles.length < detalle.cantidad) {
                        const total = await tx.keyDigital.count({ where: { productoId: detalle.productoId, estado: 'DISPONIBLE' } });
                        throw new StockInsuficienteError(detalle.productoId, total);
                    }
                    for (const key of disponibles) {
                        const resultado = await tx.keyDigital.updateMany({
                            where: { id: key.id, estado: 'DISPONIBLE' },
                            data: { estado: 'VENDIDA', ordenId: ordenRow.id },
                        });
                        if (resultado.count !== 1) {
                            const total = await tx.keyDigital.count({ where: { productoId: detalle.productoId, estado: 'DISPONIBLE' } });
                            throw new StockInsuficienteError(detalle.productoId, total);
                        }
                        keysAsignadas.push({ ...key, estado: 'VENDIDA', ordenId: ordenRow.id });
                    }
                }
            }
            const ordenMapeada = mapOrden(ordenRow);
            const pagoMapeado: Pago = { ...pagoRow, estado: pagoRow.estado as Pago['estado'] };
            return { orden: ordenMapeada, pago: pagoMapeado, keysAsignadas };
        });
    }

    async buscarOrdenPorId(id: string): Promise<Orden | null> {
        const row = await this.prisma.orden.findUnique({ where: { id }, include: { detalles: true } });
        return row ? mapOrden(row) : null;
    }

    async listarOrdenes(filtros: FiltrosOrden = {}): Promise<Orden[]> {
        const rows = await this.prisma.orden.findMany({
            where: {
                ...(filtros.usuarioId ? { usuarioId: filtros.usuarioId } : {}),
                ...(filtros.estado ? { estado: filtros.estado } : {}),
                ...(filtros.desde || filtros.hasta ? { fecha: { ...(filtros.desde ? { gte: filtros.desde } : {}), ...(filtros.hasta ? { lte: filtros.hasta } : {}) } } : {}),
                ...(filtros.correoCliente ? { compradorCorreo: { contains: filtros.correoCliente } } : {}),
            },
            include: { detalles: true },
            orderBy: { fecha: 'desc' },
        });
        return rows.map(mapOrden);
    }

    async obtenerCarrito(usuarioId: string): Promise<Carrito> {
        const row = await this.prisma.carrito.upsert({
            where: { usuarioId },
            create: { usuarioId },
            update: {},
            include: { items: true },
        });
        return { id: row.id, usuarioId: row.usuarioId, items: row.items.map((item) => ({ productoId: item.productoId, cantidad: item.cantidad })) };
    }

    async guardarCarrito(carrito: Carrito): Promise<Carrito> {
        return this.prisma.$transaction(async (tx) => {
            const row = await tx.carrito.upsert({ where: { usuarioId: carrito.usuarioId }, create: { usuarioId: carrito.usuarioId }, update: {} });
            await tx.itemCarrito.deleteMany({ where: { carritoId: row.id } });
            if (carrito.items.length) await tx.itemCarrito.createMany({ data: carrito.items.map((item) => ({ carritoId: row.id, ...item })) });
            return { ...carrito, id: row.id };
        });
    }

    async vaciarCarrito(usuarioId: string): Promise<void> {
        const carrito = await this.prisma.carrito.findUnique({ where: { usuarioId } });
        if (carrito) await this.prisma.itemCarrito.deleteMany({ where: { carritoId: carrito.id } });
    }

    async listarPagos(usuarioId?: string): Promise<Pago[]> {
        return (await this.prisma.pago.findMany({
            where: usuarioId ? { metodoPago: { usuarioId } } : {},
            orderBy: { fecha: 'desc' },
        })).map((row) => ({ ...row, estado: row.estado as Pago['estado'] }));
    }

    async usuarioComproProducto(usuarioId: string, productoId: string): Promise<boolean> {
        return (await this.prisma.orden.count({
            where: {
                usuarioId,
                estado: 'COMPLETADA',
                detalles: { some: { productoId } },
                pagos: { some: { estado: 'APROBADO' } },
            },
        })) > 0;
    }

    async guardarResena(resena: NuevaResena): Promise<Resena> {
        return this.prisma.resena.create({ data: resena });
    }

    async listarResenas(productoId?: string, usuarioId?: string): Promise<Resena[]> {
        return this.prisma.resena.findMany({
            where: { ...(productoId ? { productoId } : {}), ...(usuarioId ? { usuarioId } : {}) },
            orderBy: { fecha: 'desc' },
        });
    }

    async guardarCategoria(categoria: Categoria): Promise<Categoria> {
        return this.prisma.categoria.create({ data: categoria });
    }

    async actualizarCategoria(categoria: Categoria): Promise<Categoria> {
        return this.prisma.categoria.update({ where: { id: categoria.id }, data: { nombre: categoria.nombre } });
    }

    async eliminarCategoria(id: string): Promise<void> {
        await this.prisma.categoria.delete({ where: { id } });
    }

    async buscarCategoriaPorId(id: string): Promise<Categoria | null> {
        return this.prisma.categoria.findUnique({ where: { id } });
    }

    async listarCategorias(): Promise<Categoria[]> {
        return this.prisma.categoria.findMany({ orderBy: { nombre: 'asc' } });
    }

    async guardarGenero(genero: Genero): Promise<Genero> {
        return this.prisma.genero.create({ data: genero });
    }

    async actualizarGenero(genero: Genero): Promise<Genero> {
        return this.prisma.genero.update({ where: { id: genero.id }, data: { nombre: genero.nombre } });
    }

    async eliminarGenero(id: string): Promise<void> {
        await this.prisma.genero.delete({ where: { id } });
    }

    async buscarGeneroPorId(id: string): Promise<Genero | null> {
        return this.prisma.genero.findUnique({ where: { id } });
    }

    async listarGeneros(): Promise<Genero[]> {
        return this.prisma.genero.findMany({ orderBy: { nombre: 'asc' } });
    }

    async guardarRelacionesCatalogo(productoId: string, categoriaIds: string[], generoIds: string[]): Promise<{ categorias: ProductoCategoria[]; generos: ProductoGenero[] }> {
        return this.prisma.$transaction(async (tx) => {
            await tx.productoCategoria.deleteMany({ where: { productoId } });
            await tx.productoGenero.deleteMany({ where: { productoId } });
            const categorias: ProductoCategoria[] = [...new Set(categoriaIds)].map((categoriaId) => ({ productoId, categoriaId }));
            const generos: ProductoGenero[] = [...new Set(generoIds)].map((generoId) => ({ productoId, generoId }));
            if (categorias.length) await tx.productoCategoria.createMany({ data: categorias });
            if (generos.length) await tx.productoGenero.createMany({ data: generos });
            return { categorias, generos };
        });
    }

    async ajustarInventario(ajuste: NuevoAjusteInventario): Promise<ResultadoAjusteInventario> {
        return this.prisma.$transaction(async (tx) => {
            const clavesNuevas = ajuste.clavesNuevas ?? [];
            if (ajuste.variacion > 0 && clavesNuevas.length !== ajuste.variacion) throw new Error('Debe proporcionar una key por cada unidad agregada.');
            const disponibles = await tx.keyDigital.findMany({ where: { productoId: ajuste.productoId, estado: 'DISPONIBLE' }, orderBy: { creadoEn: 'asc' }, take: Math.abs(Math.min(0, ajuste.variacion)) });
            if (ajuste.variacion < 0 && disponibles.length < Math.abs(ajuste.variacion)) {
                const total = await tx.keyDigital.count({ where: { productoId: ajuste.productoId, estado: 'DISPONIBLE' } });
                throw new StockInsuficienteError(ajuste.productoId, total);
            }
            const row = await tx.ajusteInventario.create({ data: {
                variacion: ajuste.variacion,
                motivo: ajuste.motivo,
                usuarioId: ajuste.usuarioId,
                productoId: ajuste.productoId,
                fecha: ajuste.fecha,
            } });
            const keys: KeyDigital[] = [];
            if (ajuste.variacion > 0) {
                const created = await tx.keyDigital.createMany({ data: clavesNuevas.map((clave) => ({ clave, productoId: ajuste.productoId, estado: 'DISPONIBLE', ajusteInventarioId: row.id })) });
                void created;
                const rows = await tx.keyDigital.findMany({ where: { ajusteInventarioId: row.id } });
                keys.push(...rows.map(mapKeyDigital));
            } else if (ajuste.variacion < 0) {
                for (const key of disponibles) {
                    await tx.keyDigital.update({ where: { id: key.id }, data: { estado: 'RETIRADA', ajusteInventarioId: row.id } });
                    keys.push({ ...key, estado: 'RETIRADA', ajusteInventarioId: row.id });
                }
            }
            const ajusteMapeado: AjusteInventario = { ...row, motivo: row.motivo as AjusteInventario['motivo'] };
            return { ajuste: ajusteMapeado, keys };
        });
    }

    async listarAjustesInventario(productoId?: string): Promise<AjusteInventario[]> {
        return (await this.prisma.ajusteInventario.findMany({ where: productoId ? { productoId } : {}, orderBy: { fecha: 'desc' } }))
            .map((row) => ({ ...row, motivo: row.motivo as AjusteInventario['motivo'] }));
    }

    async obtenerResumenAdmin(desde: Date, hasta: Date): Promise<ResumenAdmin> {
        const [ordenes, productos] = await Promise.all([
            this.prisma.orden.findMany({ where: { fecha: { gte: desde, lte: hasta }, estado: 'COMPLETADA' }, include: { detalles: true } }),
            this.prisma.producto.findMany({ include: { keys: { where: { estado: 'DISPONIBLE' }, select: { id: true } } } }),
        ]);
        const ventas = new Map<string, { nombre: string; unidades: number }>();
        for (const orden of ordenes) for (const detalle of orden.detalles) {
            const venta = ventas.get(detalle.productoId) ?? { nombre: detalle.nombreProducto, unidades: 0 };
            venta.unidades += detalle.cantidad;
            ventas.set(detalle.productoId, venta);
        }
        return {
            ordenesPeriodo: ordenes.length,
            ventasCentavos: ordenes.reduce((total, orden) => total + orden.totalCentavos, 0),
            productosStockBajo: productos.filter((producto) => producto.keys.length <= producto.umbralStockBajo).length,
            productosMasVendidos: [...ventas.entries()].map(([productoId, venta]) => ({ productoId, ...venta })).sort((a, b) => b.unidades - a.unidades).slice(0, 5),
        };
    }
}
