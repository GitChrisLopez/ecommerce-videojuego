import { TiendaRepository, nuevaOrden } from './dominio/tienda.repository.js';
import { CrearOrdenDto } from './dto/crear-orden-dto.js';
import { DetalleOrden, Producto, BibliotecaItem } from './dominio/entidades.js';
import { 
    CarritoVacioError, 
    ProductoInactivoError, 
    ProductoNoEncontradoError, 
    StockInsuficienteError, 
    UsuarioNoEncontradoError,
    UsuarioNoAutorizadoError
} from './dominio/errores.js';

export class CheckoutService {
    // El servicio recibe la interfaz que es el contrato
    constructor(private readonly repo: TiendaRepository) {}

    async procesarCompra(dto: CrearOrdenDto) {
        //se valida que el carrito no este vacio
        if (!dto.items || dto.items.length === 0) {
            throw new CarritoVacioError();
        }

        // se valida que sea un cliente el que tiene el carrito y va a comprar
        const usuario = await this.repo.buscarUsuarioPorId(dto.usuarioId);
        if (!usuario) {
            throw new UsuarioNoEncontradoError(dto.usuarioId);
        }
        if (usuario.rol !== 'CLIENTE') {
            throw new UsuarioNoAutorizadoError(usuario.id);
        }

        let totalCentavos = 0;
        const detalles: DetalleOrden[] = [];
        const productosAActualizar: Producto[] = [];
        const keysAGenerar: BibliotecaItem[] = [];

        // se procesa lo que se va a comprar
        for (const item of dto.items) {
            const producto = await this.repo.buscarProductoPorId(item.productoId);
            if (!producto) {
                throw new ProductoNoEncontradoError(item.productoId);
            }

            // debe estar activo
            if (!producto.activo) {
                throw new ProductoInactivoError(producto.id);
            }

            // debe haber stock
            if (producto.stock < item.cantidad) {
                throw new StockInsuficienteError(producto.id, producto.stock);
            }

            // se da el precio en centavos
            const subtotal = producto.precioCentavos * item.cantidad;
            totalCentavos += subtotal;
            
            detalles.push({
                productoId: producto.id,
                nombreProducto: producto.nombre,
                precioUnitarioCentavos: producto.precioCentavos,
                cantidad: item.cantidad,
                subtotalCentavos: subtotal,
            });

            // se reduce el stock en base a la cantidad de copias del juego q se compro
            producto.stock -= item.cantidad;
            productosAActualizar.push(producto);

            // se genera la key para el usuario
            for (let i = 0; i < item.cantidad; i++) {
                keysAGenerar.push({
                    usuarioId: usuario.id,
                    productoId: producto.id,
                    keyAsignada: `KEY-${Math.random().toString(36).substring(2, 10).toUpperCase()}`
                });
            }
        }

        for (const p of productosAActualizar) {
            await this.repo.actualizarProducto(p);
        }
        
        for (const k of keysAGenerar) {
            await this.repo.guardarItemBiblioteca(k);
        }

        // generar la orden con los datos calculados
        const nuevaOrden: nuevaOrden = {
            numero: `ORD-${Date.now()}`,
            fecha: new Date(),
            estado: 'PROCESANDO', 
            compradorNombre: usuario.nombre,
            compradorCorreo: usuario.correo,
            direccionEnvio: dto.direccionEnvio,
            contactoEnvio: dto.contactoEnvio,
            destinatario: dto.destinatario,
            totalCentavos: totalCentavos,
            detalles: detalles,
            usuarioId: usuario.id
        };

        const ordenGuardada = await this.repo.guardarOrden(nuevaOrden);
        return ordenGuardada;
    }
}