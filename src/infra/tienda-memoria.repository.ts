import type {
    Categoria,
    Carrito,
    FiltrosCatalogo,
    FiltrosOrden,
    Genero,
    ListadoPaginado,
    KeyDigital,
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
import type { NuevaOrden, NuevoPago, NuevaResena, NuevoUsuario, TiendaRepository } from '../dominio/tienda.repository.js';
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
    private ajustes: import('../dominio/entidades.js').AjusteInventario[] = [];
    private carritos = new Map<string, Carrito>();
    private siguienteOrdenId = 1;
    private siguientePagoId = 1;
    private siguienteResenaId = 1;
    private siguienteAjusteId = 1;

    async crearUsuario(usuario: NuevoUsuario): Promise<Usuario> {
        if (this.usuarios.some((actual) => actual.correo.toLowerCase() === usuario.correo.toLowerCase())) {
            throw new Error('Ya existe un usuario con ese correo.');
        }
        const nuevo = { ...usuario, id: `usr-${this.usuarios.length + 1}` };
        this.usuarios.push(nuevo);
        return nuevo;
    }

    async buscarUsuarioPorCorreo(correo: string): Promise<Usuario | null> {
        return this.usuarios.find((usuario) => usuario.correo.toLowerCase() === correo.toLowerCase()) ?? null;
    }

    async buscarUsuarioPorId(id: string): Promise<Usuario | null> {
        return this.usuarios.find((usuario) => usuario.id === id) ?? null;
    }

    async listarUsuarios(): Promise<Usuario[]> {
        return [...this.usuarios];
    }

    async buscarProductoPorId(id: string): Promise<Producto | null> {
        return this.productos.find((producto) => producto.id === id) ?? null;
    }

    async listarCatalogo(filtros: FiltrosCatalogo): Promise<ListadoPaginado<ProductoCatalogo>> {
        const texto = filtros.texto?.toLocaleLowerCase();
        const filtrados = this.productos
            .filter((producto) => filtros.incluirInactivos || producto.activo)
            .filter((producto) => !texto || `${producto.nombre} ${producto.descripcion}`.toLocaleLowerCase().includes(texto))
            .filter((producto) => filtros.precioMinimoCentavos === undefined || producto.precioCentavos >= filtros.precioMinimoCentavos)
            .filter((producto) => filtros.precioMaximoCentavos === undefined || producto.precioCentavos <= filtros.precioMaximoCentavos)
            .filter((producto) => !filtros.soloDisponibles || this.keys.some((key) => key.productoId === producto.id && key.estado === 'DISPONIBLE'))
            .filter((producto) => !filtros.categoriaId || this.productoCategorias.some((relacion) => relacion.productoId === producto.id && relacion.categoriaId === filtros.categoriaId))
            .filter((producto) => !filtros.generoId || this.productoGeneros.some((relacion) => relacion.productoId === producto.id && relacion.generoId === filtros.generoId));
        if (filtros.ordenarPor === 'NOMBRE_ASC') filtrados.sort((a, b) => a.nombre.localeCompare(b.nombre));
        if (filtros.ordenarPor === 'PRECIO_ASC') filtrados.sort((a, b) => a.precioCentavos - b.precioCentavos);
        if (filtros.ordenarPor === 'PRECIO_DESC') filtrados.sort((a, b) => b.precioCentavos - a.precioCentavos);
        const pagina = Math.max(1, filtros.pagina ?? 1);
        const limite = Math.max(1, filtros.limite ?? 20);
        const elementos = filtrados.slice((pagina - 1) * limite, pagina * limite).map((producto) => this.productoCatalogo(producto));
        return { elementos, total: filtrados.length, pagina, limite };
    }

    async listarProductos(): Promise<ProductoCatalogo[]> {
        return this.productos.map((producto) => this.productoCatalogo(producto));
    }

    private productoCatalogo(producto: Producto): ProductoCatalogo {
        return {
            ...producto,
            categoriaIds: this.productoCategorias.filter((relacion) => relacion.productoId === producto.id).map((relacion) => relacion.categoriaId),
            generoIds: this.productoGeneros.filter((relacion) => relacion.productoId === producto.id).map((relacion) => relacion.generoId),
            keysDisponibles: this.keys.filter((key) => key.productoId === producto.id && key.estado === 'DISPONIBLE').length,
        };
    }

    async buscarMetodoPagoPorId(id: string): Promise<MetodoPago | null> {
        return this.metodosPago.find((metodo) => metodo.id === id) ?? null;
    }

    async listarMetodosPago(usuarioId?: string): Promise<MetodoPago[]> {
        return this.metodosPago.filter((metodo) => !usuarioId || metodo.usuarioId === usuarioId);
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

    async actualizarMetodoPago(metodoPago: MetodoPago): Promise<MetodoPago> {
        const indice = this.metodosPago.findIndex((actual) => actual.id === metodoPago.id);
        if (indice < 0) throw new Error(`No existe el método de pago ${metodoPago.id}.`);
        this.metodosPago[indice] = metodoPago;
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

    async listarPagos(usuarioId?: string): Promise<Pago[]> {
        return this.pagos.filter((pago) => !usuarioId || this.metodosPago.some((metodo) => metodo.id === pago.metodoPagoId && metodo.usuarioId === usuarioId));
    }

    async buscarOrdenPorId(id: string): Promise<Orden | null> {
        return this.ordenes.find((orden) => orden.id === id) ?? null;
    }

    async listarOrdenes(filtros: FiltrosOrden = {}): Promise<Orden[]> {
        return this.ordenes.filter((orden) =>
            (!filtros.usuarioId || orden.usuarioId === filtros.usuarioId)
            && (!filtros.estado || orden.estado === filtros.estado)
            && (!filtros.desde || orden.fecha >= filtros.desde)
            && (!filtros.hasta || orden.fecha <= filtros.hasta)
            && (!filtros.correoCliente || orden.compradorCorreo.toLowerCase().includes(filtros.correoCliente.toLowerCase())),
        );
    }

    async obtenerCarrito(usuarioId: string): Promise<Carrito> {
        return this.carritos.get(usuarioId) ?? { id: `car-${usuarioId}`, usuarioId, items: [] };
    }

    async guardarCarrito(carrito: Carrito): Promise<Carrito> {
        this.carritos.set(carrito.usuarioId, carrito);
        return carrito;
    }

    async vaciarCarrito(usuarioId: string): Promise<void> {
        this.carritos.set(usuarioId, { id: `car-${usuarioId}`, usuarioId, items: [] });
    }

    async usuarioComproProducto(usuarioId: string, productoId: string): Promise<boolean> {
        return this.ordenes.some((orden) =>
            orden.usuarioId === usuarioId
            && orden.estado === 'COMPLETADA'
            && orden.detalles.some((detalle) => detalle.productoId === productoId)
            && this.pagos.some((pago) => pago.ordenId === orden.id && pago.estado === 'APROBADO'),
        );
    }

    async guardarResena(resena: NuevaResena): Promise<Resena> {
        const nueva: Resena = { ...resena, id: `resena-${this.siguienteResenaId++}` };
        this.resenas.push(nueva);
        return nueva;
    }

    async listarResenas(productoId?: string, usuarioId?: string): Promise<Resena[]> {
        return this.resenas.filter((resena) => (!productoId || resena.productoId === productoId) && (!usuarioId || resena.usuarioId === usuarioId));
    }

    async guardarCategoria(categoria: Categoria): Promise<Categoria> {
        if (this.categorias.some((actual) => actual.id === categoria.id || actual.nombre.toLowerCase() === categoria.nombre.toLowerCase())) {
            throw new Error('La categoría ya existe.');
        }
        this.categorias.push(categoria);
        return categoria;
    }

    async actualizarCategoria(categoria: Categoria): Promise<Categoria> {
        const indice = this.categorias.findIndex((actual) => actual.id === categoria.id);
        if (indice < 0) throw new Error(`No existe la categoría ${categoria.id}.`);
        if (this.categorias.some((actual) => actual.id !== categoria.id && actual.nombre.toLowerCase() === categoria.nombre.toLowerCase())) throw new Error('La categoría ya existe.');
        this.categorias[indice] = categoria;
        return categoria;
    }

    async eliminarCategoria(id: string): Promise<void> {
        this.categorias = this.categorias.filter((categoria) => categoria.id !== id);
        this.productoCategorias = this.productoCategorias.filter((relacion) => relacion.categoriaId !== id);
    }

    async buscarCategoriaPorId(id: string): Promise<Categoria | null> {
        return this.categorias.find((categoria) => categoria.id === id) ?? null;
    }

    async listarCategorias(): Promise<Categoria[]> {
        return [...this.categorias];
    }

    async guardarGenero(genero: Genero): Promise<Genero> {
        if (this.generos.some((actual) => actual.id === genero.id || actual.nombre.toLowerCase() === genero.nombre.toLowerCase())) {
            throw new Error('El género ya existe.');
        }
        this.generos.push(genero);
        return genero;
    }

    async actualizarGenero(genero: Genero): Promise<Genero> {
        const indice = this.generos.findIndex((actual) => actual.id === genero.id);
        if (indice < 0) throw new Error(`No existe el género ${genero.id}.`);
        if (this.generos.some((actual) => actual.id !== genero.id && actual.nombre.toLowerCase() === genero.nombre.toLowerCase())) throw new Error('El género ya existe.');
        this.generos[indice] = genero;
        return genero;
    }

    async eliminarGenero(id: string): Promise<void> {
        this.generos = this.generos.filter((genero) => genero.id !== id);
        this.productoGeneros = this.productoGeneros.filter((relacion) => relacion.generoId !== id);
    }

    async buscarGeneroPorId(id: string): Promise<Genero | null> {
        return this.generos.find((genero) => genero.id === id) ?? null;
    }

    async listarGeneros(): Promise<Genero[]> {
        return [...this.generos];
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

    async ajustarInventario(ajuste: NuevoAjusteInventario): Promise<ResultadoAjusteInventario> {
        if (!(await this.buscarProductoPorId(ajuste.productoId))) throw new Error(`No existe el producto ${ajuste.productoId}.`);
        const clavesNuevas = ajuste.clavesNuevas ?? [];
        if (ajuste.variacion > 0 && clavesNuevas.length !== ajuste.variacion) throw new Error('Debe proporcionar una key por cada unidad agregada.');
        const disponibles = this.keys.filter((key) => key.productoId === ajuste.productoId && key.estado === 'DISPONIBLE');
        if (ajuste.variacion < 0 && disponibles.length < Math.abs(ajuste.variacion)) throw new StockInsuficienteError(ajuste.productoId, disponibles.length);
        if (clavesNuevas.some((clave) => this.keys.some((key) => key.clave === clave))) throw new Error('Una key digital ya existe.');
        const guardado = { ...ajuste, id: `ajuste-${this.siguienteAjusteId++}` };
        const keys: KeyDigital[] = [];
        if (ajuste.variacion > 0) {
            for (const clave of clavesNuevas) {
                const key: KeyDigital = { id: `key-ajuste-${guardado.id}-${keys.length + 1}`, productoId: ajuste.productoId, clave, estado: 'DISPONIBLE', ordenId: null, ajusteInventarioId: guardado.id };
                this.keys.push(key);
                keys.push(key);
            }
        } else if (ajuste.variacion < 0) {
            for (const key of disponibles.slice(0, Math.abs(ajuste.variacion))) {
                key.estado = 'RETIRADA';
                key.ajusteInventarioId = guardado.id;
                keys.push(key);
            }
        }
        this.ajustes.push(guardado);
        return { ajuste: guardado, keys };
    }

    async listarAjustesInventario(productoId?: string): Promise<import('../dominio/entidades.js').AjusteInventario[]> {
        return this.ajustes.filter((ajuste) => !productoId || ajuste.productoId === productoId);
    }

    async obtenerResumenAdmin(desde: Date, hasta: Date): Promise<ResumenAdmin> {
        const ordenes = this.ordenes.filter((orden) => orden.fecha >= desde && orden.fecha <= hasta && orden.estado === 'COMPLETADA');
        const ventas = new Map<string, { nombre: string; unidades: number }>();
        for (const orden of ordenes) for (const detalle of orden.detalles) {
            const actual = ventas.get(detalle.productoId) ?? { nombre: detalle.nombreProducto, unidades: 0 };
            actual.unidades += detalle.cantidad;
            ventas.set(detalle.productoId, actual);
        }
        return {
            ordenesPeriodo: ordenes.length,
            ventasCentavos: ordenes.reduce((total, orden) => total + orden.totalCentavos, 0),
            productosStockBajo: this.productos.filter((producto) => this.keys.filter((key) => key.productoId === producto.id && key.estado === 'DISPONIBLE').length <= producto.umbralStockBajo).length,
            productosMasVendidos: [...ventas.entries()].map(([productoId, venta]) => ({ productoId, ...venta })).sort((a, b) => b.unidades - a.unidades).slice(0, 5),
        };
    }
}
