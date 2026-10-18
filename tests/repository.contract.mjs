import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const { TiendaMemoriaRepository } = require('../dist/infra/tienda-memoria.repository.js');
const { TiendaPrismaRepository } = require('../dist/infra/tienda-prisma.repository.js');

async function verificarContrato(repo, etiqueta) {
    const usuarios = await repo.listarUsuarios();
    const usuario = usuarios.find((item) => item.rol === 'CLIENTE');
    const categoria = (await repo.listarCategorias())[0];
    const genero = (await repo.listarGeneros())[0];
    assert.ok(usuario && categoria && genero, `${etiqueta}: fixtures mínimas presentes`);
    assert.equal((await repo.buscarUsuarioPorId(usuario.id))?.correo, usuario.correo);
    assert.equal((await repo.buscarUsuarioPorCorreo(usuario.correo))?.id, usuario.id);

    const id = randomUUID();
    const producto = {
        id,
        nombre: `Producto de contrato ${etiqueta}`,
        descripcion: 'Fixture temporal para verificar el repositorio.',
        precioCentavos: 1200,
        umbralStockBajo: 1,
        activo: true,
        imagenes: [],
        clasificacionEdad: { sistema: 'ESRB', valor: 'E' },
    };
    await repo.guardarProducto(producto);
    await repo.guardarRelacionesCatalogo(id, [categoria.id], [genero.id]);
    const keyId = randomUUID();
    const claveVendible = `CONTRACT-SALE-${id}`;
    await repo.guardarKeyDigital({ id: keyId, productoId: id, clave: claveVendible, estado: 'DISPONIBLE', ordenId: null });
    assert.equal(await repo.contarKeysDisponibles(id), 1);
    const ficha = (await repo.listarCatalogo({ texto: producto.nombre, soloDisponibles: true })).elementos.find((item) => item.id === id);
    assert.equal(ficha?.keysDisponibles, 1);
    assert.deepEqual(ficha?.categoriaIds, [categoria.id]);
    assert.deepEqual(ficha?.generoIds, [genero.id]);

    const carrito = await repo.obtenerCarrito(usuario.id);
    await repo.guardarCarrito({ ...carrito, items: [{ productoId: id, cantidad: 1 }] });
    assert.equal((await repo.obtenerCarrito(usuario.id)).items[0]?.cantidad, 1);

    const metodo = {
        id: randomUUID(), usuarioId: usuario.id, nombre: `Pago contrato ${etiqueta}`, tipo: 'SIMULADO', activo: true,
    };
    await repo.guardarMetodoPago(metodo);
    assert.equal((await repo.buscarMetodoPagoPorId(metodo.id))?.usuarioId, usuario.id);

    const fecha = new Date();
    const compra = await repo.guardarResultadoCheckout({
        numero: `CONTRACT-${id}`,
        fecha,
        estado: 'COMPLETADA',
        compradorNombre: usuario.nombre,
        compradorCorreo: usuario.correo,
        totalCentavos: 1200,
        detalles: [{ productoId: id, nombreProducto: producto.nombre, precioUnitarioCentavos: 1200, cantidad: 1, subtotalCentavos: 1200 }],
        usuarioId: usuario.id,
    }, {
        metodoPagoId: metodo.id,
        importeCentavos: 1200,
        fecha,
        estado: 'APROBADO',
        motivoRechazo: null,
    });
    assert.equal(compra.keysAsignadas.length, 1);
    assert.equal((await repo.listarKeysPorOrden(compra.orden.id))[0]?.estado, 'VENDIDA');
    assert.equal(await repo.contarKeysDisponibles(id), 0);
    assert.equal(await repo.usuarioComproProducto(usuario.id, id), true);
    assert.equal((await repo.buscarOrdenPorId(compra.orden.id))?.totalCentavos, 1200);
    assert.equal((await repo.listarOrdenes({ usuarioId: usuario.id })).some((orden) => orden.id === compra.orden.id), true);
    const resena = await repo.guardarResena({
        usuarioId: usuario.id,
        productoId: id,
        calificacion: 5,
        comentario: 'Contrato verificado.',
        fecha,
    });
    assert.equal((await repo.listarResenas(id))[0]?.id, resena.id);

    const ajuste = await repo.ajustarInventario({
        productoId: id, usuarioId: usuario.id, variacion: 1, motivo: 'STOCK', fecha,
        clavesNuevas: [`CONTRACT-ADD-${id}`],
    });
    assert.equal(ajuste.keys.length, 1);
    assert.equal(await repo.contarKeysDisponibles(id), 1);
    await repo.ajustarInventario({ productoId: id, usuarioId: usuario.id, variacion: -1, motivo: 'MERMA', fecha });
    assert.equal(await repo.contarKeysDisponibles(id), 0);
    assert.equal((await repo.listarAjustesInventario(id)).length, 2);

    const productoRechazadoId = randomUUID();
    await repo.guardarProducto({ ...producto, id: productoRechazadoId, nombre: `${producto.nombre} rechazado` });
    const claveProtegida = `CONTRACT-REJECT-${productoRechazadoId}`;
    await repo.guardarKeyDigital({ id: randomUUID(), productoId: productoRechazadoId, clave: claveProtegida, estado: 'DISPONIBLE', ordenId: null });
    const rechazo = await repo.guardarResultadoCheckout({
        numero: `CONTRACT-REJECT-${productoRechazadoId}`,
        fecha,
        estado: 'CANCELADA',
        compradorNombre: usuario.nombre,
        compradorCorreo: usuario.correo,
        totalCentavos: 1200,
        detalles: [{ productoId: productoRechazadoId, nombreProducto: producto.nombre, precioUnitarioCentavos: 1200, cantidad: 1, subtotalCentavos: 1200 }],
        usuarioId: usuario.id,
    }, {
        metodoPagoId: metodo.id,
        importeCentavos: 1200,
        fecha,
        estado: 'RECHAZADO',
        motivoRechazo: 'Rechazo simulado.',
    });
    assert.equal(rechazo.pago.estado, 'RECHAZADO');
    assert.equal(await repo.contarKeysDisponibles(productoRechazadoId), 1);
    assert.equal((await repo.listarPagos(usuario.id)).some((pago) => pago.id === rechazo.pago.id), true);
    assert.ok((await repo.obtenerResumenAdmin(new Date(fecha.getTime() - 1000), new Date(fecha.getTime() + 1000))).ventasCentavos >= 1200);
    await repo.vaciarCarrito(usuario.id);
    assert.equal((await repo.obtenerCarrito(usuario.id)).items.length, 0);
}

export async function verificarContratos(prismaClient) {
    await verificarContrato(new TiendaMemoriaRepository(), 'memoria');
    await verificarContrato(new TiendaPrismaRepository(prismaClient), 'prisma');
}
