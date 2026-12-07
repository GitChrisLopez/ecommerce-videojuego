import assert from 'node:assert/strict';
import { CheckoutService } from '../checkout.service.js';
import {
    CompraRequeridaParaResenarError,
    PagoRechazadoError,
    ProductoInactivoError,
    StockInsuficienteError,
} from '../dominio/errores.js';
import type { CrearOrdenDto } from '../dto/crear-orden-dto.js';
import { TiendaMemoriaRepository } from '../infra/tienda-memoria.repository.js';
import { ProcesadorPagoSimulado } from '../infra/procesador-pago-simulado.js';

function prepararEscenario() {
    const repo = new TiendaMemoriaRepository();
    const pagos = new ProcesadorPagoSimulado();
    return { repo, pagos, servicio: new CheckoutService(repo, pagos) };
}

function compra(productoId: string, cantidad: number): CrearOrdenDto {
    return {
        usuarioId: 'usr-1',
        metodoPagoId: 'mp-1',
        items: [{ productoId, cantidad }],
    };
}

async function compraValida() {
    const { repo, servicio } = prepararEscenario();
    const resultado = await servicio.procesarCompra(compra('prod-1', 2));

    assert.ok(resultado.orden.id);
    assert.ok(resultado.orden.numero);
    assert.equal(resultado.orden.usuarioId, 'usr-1');
    assert.equal(resultado.orden.estado, 'COMPLETADA');
    assert.equal(resultado.orden.totalCentavos, 240000);
    assert.equal(resultado.pago.estado, 'APROBADO');
    assert.equal(resultado.pago.ordenId, resultado.orden.id);
    assert.deepEqual(resultado.orden.detalles, [{
        productoId: 'prod-1',
        nombreProducto: 'Elden Ring',
        precioUnitarioCentavos: 120000,
        cantidad: 2,
        subtotalCentavos: 240000,
    }]);
    assert.equal(resultado.keysAsignadas.length, 2);
    assert.ok(resultado.keysAsignadas.every((key) => key.estado === 'VENDIDA' && key.ordenId === resultado.orden.id));
    assert.equal(await repo.contarKeysDisponibles('prod-1'), 8);

    const resena = await servicio.crearResena({
        usuarioId: 'usr-1',
        productoId: 'prod-1',
        calificacion: 5,
        comentario: 'Compra verificada.',
    });
    assert.equal(resena.usuarioId, 'usr-1');
    assert.equal(resena.productoId, 'prod-1');

    console.log('[OK] Compra aprobada: la orden se completa y se asignan dos keys existentes; luego se permite la reseña.');
}

async function compraSinKeys() {
    const { repo, servicio } = prepararEscenario();

    await assert.rejects(
        () => servicio.procesarCompra(compra('prod-2', 1)),
        StockInsuficienteError,
        'La compra sin keys debe lanzar StockInsuficienteError.',
    );
    assert.equal(await repo.contarKeysDisponibles('prod-2'), 0);
    assert.equal((await repo.listarPagos()).length, 0);

    console.log('[OK] Compra rechazada: Undertale no tiene keys disponibles.');
}

async function compraDeProductoInactivo() {
    const { repo, servicio } = prepararEscenario();

    await assert.rejects(
        () => servicio.procesarCompra(compra('prod-3', 1)),
        ProductoInactivoError,
        'La compra de un producto inactivo debe lanzar ProductoInactivoError.',
    );
    assert.equal(await repo.contarKeysDisponibles('prod-3'), 5);

    console.log('[OK] Compra rechazada: GTA 6 está inactivo y sus keys siguen disponibles.');
}

async function resenaSinCompraAprobada() {
    const { repo, servicio } = prepararEscenario();

    await assert.rejects(
        () => servicio.crearResena({
            usuarioId: 'usr-1',
            productoId: 'prod-1',
            calificacion: 4,
            comentario: 'No compré este juego.',
        }),
        CompraRequeridaParaResenarError,
        'Una reseña sin compra aprobada debe rechazarse.',
    );
    assert.equal((await repo.listarResenas()).length, 0);

    console.log('[OK] Reseña rechazada: requiere una compra aprobada del juego.');
}

async function pagoRechazadoSeRegistraSinVenderKeys() {
    const { repo, pagos, servicio } = prepararEscenario();
    pagos.rechazarSiguiente('Fondos de prueba insuficientes');

    await assert.rejects(
        () => servicio.procesarCompra(compra('prod-1', 2)),
        PagoRechazadoError,
        'El checkout debe informar que el pago simulado fue rechazado.',
    );

    const pagosGuardados = await repo.listarPagos();
    assert.equal(pagosGuardados.length, 1);
    const pagoGuardado = pagosGuardados[0];
    assert.ok(pagoGuardado);
    assert.equal(pagoGuardado.estado, 'RECHAZADO');
    assert.equal(pagoGuardado.motivoRechazo, 'Fondos de prueba insuficientes');
    assert.equal((await repo.listarOrdenes())[0]?.estado, 'CANCELADA');
    assert.equal(await repo.contarKeysDisponibles('prod-1'), 10);
    assert.deepEqual(await repo.listarKeysPorOrden(pagoGuardado.ordenId), []);

    console.log('[OK] Pago rechazado registrado con motivo; las diez keys siguen disponibles.');
}

async function main() {
    await compraValida();
    await compraSinKeys();
    await compraDeProductoInactivo();
    await resenaSinCompraAprobada();
    await pagoRechazadoSeRegistraSinVenderKeys();
    console.log('\n5/5 escenarios dieron el resultado esperado.');
}

main().catch((error: unknown) => {
    console.error('[FALLO] Un escenario no dio el resultado esperado:', error);
    process.exitCode = 1;
});
