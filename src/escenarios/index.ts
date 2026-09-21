import assert from 'node:assert/strict';
import { CheckoutService } from '../checkout.service.js';
import { ProductoInactivoError, StockInsuficienteError } from '../dominio/errores.js';
import type { CrearOrdenDto } from '../dto/crear-orden-dto.js';
import { TiendaMemoriaRepository } from '../infra/tienda-memoria.repository.js';

// Este es el único lugar del programa que elige la implementación de datos.
// Cada escenario comienza con el inventario original del repositorio.
function prepararEscenario() {
    const repo = new TiendaMemoriaRepository();
    return { repo, servicio: new CheckoutService(repo) };
}

function compra(productoId: string, cantidad: number): CrearOrdenDto {
    return {
        usuarioId: 'usr-1',
        destinatario: 'Cliente Prueba',
        direccionEnvio: 'Entrega digital',
        contactoEnvio: 'cliente@itson.mx',
        items: [{ productoId, cantidad }],
    };
}

async function compraValida() {
    const { repo, servicio } = prepararEscenario();
    const orden = await servicio.procesarCompra(compra('prod-1', 2));

    assert.ok(orden.id);
    assert.ok(orden.numero);
    assert.equal(orden.usuarioId, 'usr-1');
    assert.equal(orden.estado, 'PROCESANDO');
    assert.equal(orden.totalCentavos, 240000);
    assert.deepEqual(orden.detalles, [{
        productoId: 'prod-1',
        nombreProducto: 'Elden Ring',
        precioUnitarioCentavos: 120000,
        cantidad: 2,
        subtotalCentavos: 240000,
    }]);
    assert.equal((await repo.buscarProductoPorId('prod-1'))?.stock, 8);

    console.log('[OK] Compra válida: 2 copias de Elden Ring, total 240000 centavos y stock restante 8.');
}

async function compraSinStock() {
    const { repo, servicio } = prepararEscenario();

    await assert.rejects(
        () => servicio.procesarCompra(compra('prod-2', 1)),
        StockInsuficienteError,
        'La compra sin existencias debe lanzar StockInsuficienteError.',
    );
    assert.equal((await repo.buscarProductoPorId('prod-2'))?.stock, 0);

    console.log('[OK] Compra rechazada: Undertale no tiene stock (StockInsuficienteError).');
}

async function compraDeProductoInactivo() {
    const { repo, servicio } = prepararEscenario();

    await assert.rejects(
        () => servicio.procesarCompra(compra('prod-3', 1)),
        ProductoInactivoError,
        'La compra de un producto inactivo debe lanzar ProductoInactivoError.',
    );
    assert.equal((await repo.buscarProductoPorId('prod-3'))?.stock, 5);

    console.log('[OK] Compra rechazada: GTA 6 está inactivo (ProductoInactivoError).');
}

async function main() {
    await compraValida();
    await compraSinStock();
    await compraDeProductoInactivo();
    console.log('\n3/3 escenarios dieron el resultado esperado.');
}

main().catch((error: unknown) => {
    console.error('[FALLO] Un escenario no dio el resultado esperado:', error);
    process.exitCode = 1;
});
