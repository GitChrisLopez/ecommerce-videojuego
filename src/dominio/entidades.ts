export interface Carrito {
    id: string;
    items: ItemCarrito[];
    usuarioId: string;
}

export interface ItemCarrito {
    cantidad: number;
    productoId: string;
}

export interface ClasificacionEdad {
    sistema: string;
    valor: string;
}

export interface Producto {
    id: string;
    nombre: string;
    descripcion: string;
    precioCentavos: number;
    umbralStockBajo: number;
    activo: boolean;
    imagenes: string[];
    clasificacionEdad: ClasificacionEdad;
}

export type EstadoKeyDigital = 'DISPONIBLE' | 'VENDIDA';

export interface KeyDigital {
    id: string;
    productoId: string;
    clave: string;
    estado: EstadoKeyDigital;
    ordenId: string | null;
}

export type Rol = 'ADMINISTRADOR' | 'CLIENTE';

export interface Usuario {
    id: string;
    nombre: string;
    correo: string;
    telefono: string;
    passwordHash: string;
    rol: Rol;
}

export interface DetalleOrden {
    nombreProducto: string;
    precioUnitarioCentavos: number;
    cantidad: number;
    subtotalCentavos: number;
    productoId: string;
}

export type EstadoOrden = 'PENDIENTE_PAGO' | 'COMPLETADA' | 'CANCELADA';

export interface Orden {
    id: string;
    numero: string;
    fecha: Date;
    estado: EstadoOrden;
    compradorNombre: string;
    compradorCorreo: string;
    totalCentavos: number;
    detalles: DetalleOrden[];
    usuarioId: string;
}

export type EstadoPago = 'APROBADO' | 'RECHAZADO';

export interface MetodoPago {
    id: string;
    usuarioId: string;
    nombre: string;
    tipo: 'SIMULADO';
    activo: boolean;
}

export interface Pago {
    id: string;
    ordenId: string;
    metodoPagoId: string;
    importeCentavos: number;
    fecha: Date;
    estado: EstadoPago;
    motivoRechazo: string | null;
}

export interface Resena {
    id: string;
    usuarioId: string;
    productoId: string;
    calificacion: number;
    comentario: string;
    fecha: Date;
}

export interface Categoria {
    id: string;
    nombre: string;
}

export interface Genero {
    id: string;
    nombre: string;
}

export interface ProductoCategoria {
    productoId: string;
    categoriaId: string;
}

export interface ProductoGenero {
    productoId: string;
    generoId: string;
}

export interface AjusteInventario {
    id: string;
    fecha: Date;
    variacion: number;
    motivo: 'STOCK' | 'MERMA' | 'CORRECCION';
    usuarioId: string;
    productoId: string;
}

export interface ResultadoCheckout {
    orden: Orden;
    pago: Pago;
    keysAsignadas: KeyDigital[];
}
