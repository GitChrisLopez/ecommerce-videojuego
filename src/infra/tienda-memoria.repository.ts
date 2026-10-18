import type {
    Categoria,
    Genero,
    KeyDigital,
    MetodoPago,
    Orden,
    Pago,
    Producto,
    ProductoCategoria,
    ProductoGenero,
    Resena,
    ResultadoCheckout,
    Usuario,
} from '../dominio/entidades.js';
import type { NuevaOrden, NuevoPago, TiendaRepository } from '../dominio/tienda.repository.js';
import { StockInsuficienteError } from '../dominio/errores.js';

const crearKeysDisponibles = (productoId: string, prefijo: string, cantidad: number): KeyDigital[] =>
    Array.from({ length: cantidad }, (_, indice) => ({
        id: `key-${productoId}-${indice + 1}`,
        productoId,
        clave: `TEST-${prefijo}-${String(indice + 1).padStart(3, '0')}`,
        estado: 'DISPONIBLE',
        ordenId: null,
    }));

export class TiendaMemoriaRepository implements TiendaRepository {
    private usuarios: Usuario[] = [
        {
            id: 'usr-1',
            nombre: 'Cliente Prueba',
            correo: 'cliente@itson.mx',
            telefono: '+526441234567',
            passwordHash: '$argon2id$test-fixture$client-hash',
            rol: 'CLIENTE',
        },
        {
            id: 'usr-2',
            nombre: 'Admin Prueba',
            correo: 'admin@itson.mx',
            telefono: '+526441234568',
            passwordHash: '$argon2id$test-fixture$admin-hash',
            rol: 'ADMINISTRADOR',
        },
    ];

    private productos: Producto[] = [
        {
            id: 'prod-1',
            nombre: 'Elden Ring',
            descripcion: 'Juego RPG',
            precioCentavos: 120000,
            umbralStockBajo: 2,
            activo: true,
            imagenes: [],
            clasificacionEdad: { sistema: 'PEGI', valor: '18' },
        },
        {
            id: 'prod-2',
            nombre: 'Undertale',
            descripcion: 'RPG',
            precioCentavos: 30000,
            umbralStockBajo: 1,
            activo: true,
            imagenes: [],
            clasificacionEdad: { sistema: 'PEGI', valor: '12' },
        },
        {
            id: 'prod-3',
            nombre: 'GTA 6',
            descripcion: 'Juego de mundo abierto',
            precioCentavos: 80000,
            umbralStockBajo: 2,
            activo: false,
            imagenes: [],
            clasificacionEdad: { sistema: 'PEGI', valor: '18' },
        },
    ];

    private keys: KeyDigital[] = [
        ...crearKeysDisponibles('prod-1', 'ELDEN', 10),
        ...crearKeysDisponibles('prod-3', 'GTA6', 5),
    ];

    private metodosPago: MetodoPago[] = [
        { id: 'mp-1', usuarioId: 'usr-1', nombre: 'Pago simulado', tipo: 'SIMULADO', activo: true },
    ];

    private categorias: Categoria[] = [
        { id: 'cat-1', nombre: 'Acción' },
        { id: 'cat-2', nombre: 'Aventura' },
    ];

    private generos: Genero[] = [
        { id: 'gen-1', nombre: 'RPG' },
        { id: 'gen-2', nombre: 'Acción' },
        { id: 'gen-3', nombre: 'Indie' },
    ];

    private productoCategorias: ProductoCategoria[] = [
        { productoId: 'prod-1', categoriaId: 'cat-1' },
        { productoId: 'prod-1', categoriaId: 'cat-2' },
        { productoId: 'prod-2', categoriaId: 'cat-2' },
        { productoId: 'prod-3', categoriaId: 'cat-1' },
    ];

    private productoGeneros: ProductoGenero[] = [
        { productoId: 'prod-1', generoId: 'gen-1' },
        { productoId: 'prod-1', generoId: 'gen-2' },
        { productoId: 'prod-2', generoId: 'gen-1' },
        { productoId: 'prod-2', generoId: 'gen-3' },
        { productoId: 'prod-3', generoId: 'gen-2' },
    ];

    private ordenes: Orden[] = [];
    private pagos: Pago[] = [];
    private resenas: Resena[] = [];
    private siguienteOrdenId = 1;
    private siguientePagoId = 1;
    private siguienteResenaId = 1;

    async buscarUsuarioPorId(id: string): Promise<Usuario | null> {
        return this.usuarios.find((usuario) => usuario.id === id) ?? null;
    }

    async buscarProductoPorId(id: string): Promise<Producto | null> {
        return this.productos.find((producto) => producto.id === id) ?? null;
    }

    async buscarMetodoPagoPorId(id: string): Promise<MetodoPago | null> {
        return this.metodosPago.find((metodo) => metodo.id === id) ?? null;
    }

    async actualizarProducto(producto: Producto): Promise<Producto> {
        const indice = this.productos.findIndex((actual) => actual.id === producto.id);
        if (indice < 0) {
            throw new Error(`No existe el producto ${producto.id} para actualizar.`);
        }
        this.productos[indice] = producto;
        return producto;
    }

    async guardarProducto(producto: Producto): Promise<Producto> {
        if (this.productos.some((actual) => actual.id === producto.id)) {
            throw new Error(`Ya existe el producto ${producto.id}.`);
        }
        this.productos.push(producto);
        return producto;
    }

    async guardarKeyDigital(key: KeyDigital): Promise<KeyDigital> {
        if (this.keys.some((actual) => actual.id === key.id || actual.clave === key.clave)) {
            throw new Error('El identificador o la clave digital ya existe.');
        }
        if (key.estado !== 'DISPONIBLE' || key.ordenId !== null) {
            throw new Error('Una key nueva debe registrarse disponible y sin una orden de venta.');
        }
        if (!(await this.buscarProductoPorId(key.productoId))) {
            throw new Error(`No existe el producto ${key.productoId} para la key digital.`);
        }
        this.keys.push(key);
        return key;
    }

    async contarKeysDisponibles(productoId: string): Promise<number> {
        return this.keys.filter((key) => key.productoId === productoId && key.estado === 'DISPONIBLE').length;
    }

    async listarKeysDisponibles(productoId: string): Promise<KeyDigital[]> {
        return this.keys.filter((key) => key.productoId === productoId && key.estado === 'DISPONIBLE');
    }

    async listarKeysPorOrden(ordenId: string): Promise<KeyDigital[]> {
        return this.keys.filter((key) => key.ordenId === ordenId && key.estado === 'VENDIDA');
    }

    async guardarMetodoPago(metodoPago: MetodoPago): Promise<MetodoPago> {
        if (this.metodosPago.some((actual) => actual.id === metodoPago.id)) {
            throw new Error(`Ya existe el método de pago ${metodoPago.id}.`);
        }
        this.metodosPago.push(metodoPago);
        return metodoPago;
    }

    async guardarResultadoCheckout(orden: NuevaOrden, pago: NuevoPago): Promise<ResultadoCheckout> {
        if (pago.importeCentavos !== orden.totalCentavos) {
            throw new Error('El importe del pago debe coincidir con el total de la orden.');
        }
        const metodoPago = this.metodosPago.find((metodo) => metodo.id === pago.metodoPagoId);
        if (!metodoPago || !metodoPago.activo || metodoPago.usuarioId !== orden.usuarioId) {
            throw new Error('El checkout debe usar un método de pago activo del comprador.');
        }

        const ordenId = `ord-${this.siguienteOrdenId}`;
        const keysAsignadas: KeyDigital[] = [];

        if (pago.estado === 'APROBADO') {
            if (orden.estado !== 'COMPLETADA' || pago.motivoRechazo !== null) {
                throw new Error('Un pago aprobado requiere una orden completada y no puede tener motivo de rechazo.');
            }
            for (const detalle of orden.detalles) {
                const disponibles = this.keys.filter(
                    (key) => key.productoId === detalle.productoId && key.estado === 'DISPONIBLE',
                );
                if (disponibles.length < detalle.cantidad) {
                    throw new StockInsuficienteError(detalle.productoId, disponibles.length);
                }
                keysAsignadas.push(...disponibles.slice(0, detalle.cantidad));
            }
        } else if (orden.estado !== 'CANCELADA' || !pago.motivoRechazo) {
            throw new Error('Un pago rechazado requiere una orden cancelada y un motivo registrado.');
        }

        const ordenGuardada: Orden = { ...orden, id: ordenId };
        const pagoGuardado: Pago = {
            ...pago,
            id: `pago-${this.siguientePagoId}`,
            ordenId,
        };

        // La verificación y la asignación ocurren en una sola operación síncrona en memoria.
        for (const keyAsignada of keysAsignadas) {
            keyAsignada.estado = 'VENDIDA';
            keyAsignada.ordenId = ordenId;
        }
        this.ordenes.push(ordenGuardada);
        this.pagos.push(pagoGuardado);
        this.siguienteOrdenId++;
        this.siguientePagoId++;

        return { orden: ordenGuardada, pago: pagoGuardado, keysAsignadas: [...keysAsignadas] };
    }

    async listarPagos(): Promise<Pago[]> {
        return [...this.pagos];
    }

    async listarOrdenes(): Promise<Orden[]> {
        return [...this.ordenes];
    }

    async usuarioComproProducto(usuarioId: string, productoId: string): Promise<boolean> {
        return this.ordenes.some((orden) =>
            orden.usuarioId === usuarioId
            && orden.estado === 'COMPLETADA'
            && orden.detalles.some((detalle) => detalle.productoId === productoId)
            && this.pagos.some((pago) => pago.ordenId === orden.id && pago.estado === 'APROBADO'),
        );
    }

    async guardarResena(resena: Omit<Resena, 'id'>): Promise<Resena> {
        const nueva: Resena = { ...resena, id: `resena-${this.siguienteResenaId++}` };
        this.resenas.push(nueva);
        return nueva;
    }

    async listarResenas(): Promise<Resena[]> {
        return [...this.resenas];
    }

    async guardarCategoria(categoria: Categoria): Promise<Categoria> {
        this.categorias.push(categoria);
        return categoria;
    }

    async guardarGenero(genero: Genero): Promise<Genero> {
        this.generos.push(genero);
        return genero;
    }

    async guardarRelacionesCatalogo(
        productoId: string,
        categoriaIds: string[],
        generoIds: string[],
    ): Promise<{ categorias: ProductoCategoria[]; generos: ProductoGenero[] }> {
        if (!(await this.buscarProductoPorId(productoId))) {
            throw new Error(`No existe el producto ${productoId} para asignar categorías y géneros.`);
        }
        if (categoriaIds.some((id) => !this.categorias.some((categoria) => categoria.id === id))) {
            throw new Error('Una o más categorías no existen.');
        }
        if (generoIds.some((id) => !this.generos.some((genero) => genero.id === id))) {
            throw new Error('Uno o más géneros no existen.');
        }

        this.productoCategorias = this.productoCategorias.filter((relacion) => relacion.productoId !== productoId);
        this.productoGeneros = this.productoGeneros.filter((relacion) => relacion.productoId !== productoId);
        const categorias = [...new Set(categoriaIds)].map((categoriaId) => ({ productoId, categoriaId }));
        const generos = [...new Set(generoIds)].map((generoId) => ({ productoId, generoId }));
        this.productoCategorias.push(...categorias);
        this.productoGeneros.push(...generos);
        return { categorias, generos };
    }
}
