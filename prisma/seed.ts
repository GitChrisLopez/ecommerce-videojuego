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

    const categorias = await Promise.all(['Acción', 'Aventura', 'Independiente', 'Estrategia', 'Deportes', 'Simulación', 'Terror', 'Plataformas'].map((nombre) => prisma.categoria.upsert({
        where: { nombre }, create: { nombre }, update: {},
    })));
    const generos = await Promise.all(['RPG', 'Acción', 'Indie', 'Aventura', 'Estrategia', 'Deportes', 'Carreras', 'Simulación', 'Terror', 'Plataformas', 'Puzles'].map((nombre) => prisma.genero.upsert({
        where: { nombre }, create: { nombre }, update: {},
    })));

    const productos: Array<{
        id: string;
        nombre: string;
        descripcion: string;
        precioCentavos: number;
        umbralStockBajo: number;
        activo: boolean;
        clasificacionSistema: string;
        clasificacionValor: string;
        categorias: string[];
        generos: string[];
        cantidadKeys: number;
    }> = [
        { id: 'seed-juego-aventura', nombre: 'Ecos de Sal', descripcion: 'Explora ruinas costeras, abre rutas selladas y reconstruye la historia de una expedición perdida.', precioCentavos: 2499, umbralStockBajo: 2, activo: true, clasificacionSistema: 'PEGI', clasificacionValor: '12', categorias: ['Aventura'], generos: ['Aventura', 'RPG'], cantidadKeys: 12 },
        { id: 'seed-juego-indie', nombre: 'Isla de Papel', descripcion: 'Cruza una isla dibujada a mano; cada desvío revela una ruta nueva.', precioCentavos: 999, umbralStockBajo: 1, activo: true, clasificacionSistema: 'ESRB', clasificacionValor: 'E', categorias: ['Independiente'], generos: ['Indie'], cantidadKeys: 3 },
        { id: 'seed-juego-inactivo', nombre: 'Juego fuera de catálogo', descripcion: 'Ejemplo inactivo para probar validaciones.', precioCentavos: 4999, umbralStockBajo: 1, activo: false, clasificacionSistema: 'PEGI', clasificacionValor: '18', categorias: ['Acción'], generos: ['Acción'], cantidadKeys: 2 },
        { id: 'seed-juego-sin-keys', nombre: 'Juego agotado', descripcion: 'Ejemplo activo sin keys disponibles.', precioCentavos: 1999, umbralStockBajo: 1, activo: true, clasificacionSistema: 'PEGI', clasificacionValor: '7', categorias: ['Plataformas'], generos: ['Plataformas'], cantidadKeys: 0 },
        { id: 'seed-juego-nebula', nombre: 'Náufragos de Nébula', descripcion: 'Repara una estación a la deriva y busca las grabaciones de la tripulación desaparecida.', precioCentavos: 3499, umbralStockBajo: 2, activo: true, clasificacionSistema: 'PEGI', clasificacionValor: '12', categorias: ['Aventura', 'Independiente'], generos: ['Aventura', 'RPG'], cantidadKeys: 6 },
        { id: 'seed-juego-bastion', nombre: 'Último Bastión', descripcion: 'Asigna unidades a las murallas y resiste cada oleada antes de que caiga la noche.', precioCentavos: 7999, umbralStockBajo: 2, activo: true, clasificacionSistema: 'PEGI', clasificacionValor: '16', categorias: ['Estrategia', 'Acción'], generos: ['Estrategia', 'Acción'], cantidadKeys: 5 },
        { id: 'seed-juego-grand-prix', nombre: 'Grand Prix Solar', descripcion: 'Ajusta el monoplaza y compite en trazados orbitales contra el reloj.', precioCentavos: 1999, umbralStockBajo: 2, activo: true, clasificacionSistema: 'ESRB', clasificacionValor: 'E', categorias: ['Deportes'], generos: ['Carreras'], cantidadKeys: 7 },
        { id: 'seed-juego-bosque', nombre: 'Bosque de Bruma', descripcion: 'Conecta senderos entre ruinas y activa los mecanismos que abren nuevas zonas del bosque.', precioCentavos: 1299, umbralStockBajo: 2, activo: true, clasificacionSistema: 'PEGI', clasificacionValor: '7', categorias: ['Independiente', 'Plataformas'], generos: ['Indie', 'Plataformas', 'Puzles'], cantidadKeys: 6 },
        { id: 'seed-juego-cancha', nombre: 'Cancha de Campeones', descripcion: 'Elige la alineación, gestiona los cambios y completa una temporada de partidos breves.', precioCentavos: 5999, umbralStockBajo: 2, activo: true, clasificacionSistema: 'ESRB', clasificacionValor: 'E', categorias: ['Deportes'], generos: ['Deportes'], cantidadKeys: 5 },
        { id: 'seed-juego-medianoche', nombre: 'Turno de Medianoche', descripcion: 'Revisa las habitaciones cerradas y sigue las pistas que aparecen después del último turno.', precioCentavos: 4499, umbralStockBajo: 2, activo: true, clasificacionSistema: 'PEGI', clasificacionValor: '18', categorias: ['Terror', 'Aventura'], generos: ['Terror', 'Aventura'], cantidadKeys: 4 },
        { id: 'seed-juego-cobalto', nombre: 'Estación Cobalto', descripcion: 'Equilibra energía, agua y rutas de carga para mantener la colonia en órbita.', precioCentavos: 2799, umbralStockBajo: 2, activo: true, clasificacionSistema: 'PEGI', clasificacionValor: '12', categorias: ['Simulación', 'Estrategia'], generos: ['Simulación', 'Estrategia'], cantidadKeys: 6 },
        { id: 'seed-juego-piezas-cosmos', nombre: 'Piezas del Cosmos', descripcion: 'Resuelve patrones de estrellas para desbloquear constelaciones nuevas.', precioCentavos: 499, umbralStockBajo: 2, activo: true, clasificacionSistema: 'ESRB', clasificacionValor: 'E', categorias: ['Independiente'], generos: ['Puzles', 'Indie'], cantidadKeys: 5 },
    ];

    const categoriaPorNombre = new Map(categorias.map((categoria) => [categoria.nombre, categoria.id]));
    const generoPorNombre = new Map(generos.map((genero) => [genero.nombre, genero.id]));
    for (const producto of productos) {
        const { categorias: nombresCategorias, generos: nombresGeneros, cantidadKeys, ...datosProducto } = producto;
        await prisma.producto.upsert({ where: { id: producto.id }, create: datosProducto, update: datosProducto });
        await prisma.imagenProducto.deleteMany({ where: { productoId: producto.id } });
        await prisma.imagenProducto.create({ data: {
            productoId: producto.id,
            url: `https://placehold.co/640x360?text=${encodeURIComponent(producto.nombre)}`,
            textoAlt: producto.nombre,
            posicion: 0,
        } });
        await prisma.productoCategoria.deleteMany({ where: { productoId: producto.id } });
        await prisma.productoGenero.deleteMany({ where: { productoId: producto.id } });
        await prisma.productoCategoria.createMany({ data: nombresCategorias.map((nombre) => ({ productoId: producto.id, categoriaId: categoriaPorNombre.get(nombre)! })) });
        await prisma.productoGenero.createMany({ data: nombresGeneros.map((nombre) => ({ productoId: producto.id, generoId: generoPorNombre.get(nombre)! })) });
    }

    const keys: Array<{ productoId: string; clave: string }> = [];
    for (const producto of productos) {
        const prefijo = producto.id.replace(/^seed-juego-/, '').toUpperCase().replace(/[^A-Z0-9]+/g, '-');
        for (let numero = 1; numero <= producto.cantidadKeys; numero++) {
            keys.push({ productoId: producto.id, clave: `DEMO-${prefijo}-${String(numero).padStart(3, '0')}` });
        }
    }
    await Promise.all(keys.map(({ productoId, clave }) => prisma.keyDigital.upsert({
        where: { clave },
        create: { productoId, clave, estado: 'DISPONIBLE' },
        update: {},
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
