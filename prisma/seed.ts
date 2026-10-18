import 'dotenv/config';
import { hash } from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function requerido(nombre: string): string {
    const valor = process.env[nombre];
    if (!valor?.trim()) throw new Error(`Falta configurar ${nombre} para ejecutar la semilla.`);
    return valor.trim();
}

async function main(): Promise<void> {
    const usuarios = [
        {
            nombre: requerido('SEED_ADMIN_NAME'),
            correo: requerido('SEED_ADMIN_EMAIL'),
            telefono: '+520000000001',
            password: requerido('SEED_ADMIN_PASSWORD'),
            rol: 'ADMINISTRADOR',
        },
        {
            nombre: requerido('SEED_CLIENT_NAME'),
            correo: requerido('SEED_CLIENT_EMAIL'),
            telefono: '+520000000002',
            password: requerido('SEED_CLIENT_PASSWORD'),
            rol: 'CLIENTE',
        },
    ];

    const [admin, cliente] = await Promise.all(usuarios.map(async (usuario) => {
        const passwordHash = await hash(usuario.password, 12);
        return prisma.usuario.upsert({
            where: { correo: usuario.correo },
            create: {
                nombre: usuario.nombre,
                correo: usuario.correo,
                telefono: usuario.telefono,
                passwordHash,
                rol: usuario.rol,
            },
            update: { nombre: usuario.nombre, telefono: usuario.telefono, rol: usuario.rol },
        });
    }));

    const categorias = await Promise.all(['Acción', 'Aventura', 'Independiente'].map((nombre) => prisma.categoria.upsert({
        where: { nombre }, create: { nombre }, update: {},
    })));
    const generos = await Promise.all(['RPG', 'Acción', 'Indie', 'Aventura'].map((nombre) => prisma.genero.upsert({
        where: { nombre }, create: { nombre }, update: {},
    })));

    const productos = [
        { id: 'seed-juego-aventura', nombre: 'Aventura de prueba', descripcion: 'Juego activo con keys de prueba para recorrer el checkout.', precioCentavos: 2499, umbralStockBajo: 2, activo: true, clasificacionSistema: 'PEGI', clasificacionValor: '12' },
        { id: 'seed-juego-indie', nombre: 'Indie de prueba', descripcion: 'Juego activo de ejemplo con pocas unidades.', precioCentavos: 999, umbralStockBajo: 1, activo: true, clasificacionSistema: 'ESRB', clasificacionValor: 'E' },
        { id: 'seed-juego-inactivo', nombre: 'Juego fuera de catálogo', descripcion: 'Ejemplo inactivo para probar validaciones.', precioCentavos: 4999, umbralStockBajo: 1, activo: false, clasificacionSistema: 'PEGI', clasificacionValor: '18' },
        { id: 'seed-juego-sin-keys', nombre: 'Juego agotado', descripcion: 'Ejemplo activo sin keys disponibles.', precioCentavos: 1999, umbralStockBajo: 1, activo: true, clasificacionSistema: 'PEGI', clasificacionValor: '7' },
    ];

    for (const [indice, producto] of productos.entries()) {
        await prisma.producto.upsert({ where: { id: producto.id }, create: producto, update: producto });
        await prisma.imagenProducto.deleteMany({ where: { productoId: producto.id } });
        await prisma.imagenProducto.create({ data: {
            productoId: producto.id,
            url: `https://placehold.co/640x360?text=${encodeURIComponent(producto.nombre)}`,
            textoAlt: producto.nombre,
            posicion: 0,
        } });
        await prisma.productoCategoria.deleteMany({ where: { productoId: producto.id } });
        await prisma.productoGenero.deleteMany({ where: { productoId: producto.id } });
        await prisma.productoCategoria.createMany({ data: [{ productoId: producto.id, categoriaId: categorias[indice % categorias.length]!.id }] });
        await prisma.productoGenero.createMany({ data: [{ productoId: producto.id, generoId: generos[indice % generos.length]!.id }] });
    }

    const keys: Array<{ productoId: string; clave: string }> = [];
    for (let numero = 1; numero <= 12; numero++) keys.push({ productoId: productos[0]!.id, clave: `DEMO-AVENTURA-${String(numero).padStart(3, '0')}` });
    for (let numero = 1; numero <= 3; numero++) keys.push({ productoId: productos[1]!.id, clave: `DEMO-INDIE-${String(numero).padStart(3, '0')}` });
    for (let numero = 1; numero <= 2; numero++) keys.push({ productoId: productos[2]!.id, clave: `DEMO-INACTIVO-${String(numero).padStart(3, '0')}` });
    await Promise.all(keys.map(({ productoId, clave }) => prisma.keyDigital.upsert({
        where: { clave },
        create: { productoId, clave, estado: 'DISPONIBLE' },
        update: { productoId, estado: 'DISPONIBLE', ordenId: null },
    })));

    const metodoExistente = await prisma.metodoPago.findFirst({ where: { usuarioId: cliente.id, nombre: 'Pago simulado' } });
    if (metodoExistente) {
        await prisma.metodoPago.update({ where: { id: metodoExistente.id }, data: { activo: true, tipo: 'SIMULADO' } });
    } else {
        await prisma.metodoPago.create({ data: { usuarioId: cliente.id, nombre: 'Pago simulado', tipo: 'SIMULADO', activo: true } });
    }

    console.log(`Semilla lista: ${admin.correo} (${admin.rol}), ${cliente.correo} (${cliente.rol}), ${productos.length} juegos y ${keys.length} keys de ejemplo.`);
}

main()
    .catch((error: unknown) => {
        console.error('No se pudo ejecutar la semilla.', error);
        process.exitCode = 1;
    })
    .finally(async () => prisma.$disconnect());
