export interface carrito {
    id: string;
    items: itemCarrito[];
    usuarioId: string;
}

export interface itemCarrito {
    cantidad: number;
    productoId: string;
}

export interface producto {
    id: string;
    nombre: string;
    descripcion: string;
    precioCentavos: number;
    stock: number;
    umbralStockBajo: number;
    activo: boolean;
    imagenes: string[];
    key: string;
    categoriaId: string;
}

export type Rol = 'ADMINISTRADOR' | 'CLIENTE';

export interface usuario {
    id: string;
    nombre: string;
    correo: string;
    rol: Rol;
}

export interface detalleOrden {
    nombreProducto: string;
    precioUnitarioCentavos: number;
    cantidad: number;
    subtotalCentavos: number;
    productoId: string;
}

export type estadoOrden = 'PENDIENTE' | 'PROCESANDO' | 'ENVIADO' | 'ENTREGADO' | 'CANCELADO';

export interface orden {
    id: string;
    numero: string;
    fecha: Date;
    estado: estadoOrden;
    compradorNombre: string;
    compradorCorreo: string;
    direccionEnvio: string;
    contactoEnvio: string;
    totalCentavos: number;
    destinatario: string;
    detalles: detalleOrden[];
    usuarioId: string;
}

export type motivoAjuste = 'STOCK' | 'MERMA' | 'CORRECCION';

export interface ajusteInventario {
    id: string;
    fecha: Date;
    variacion: number;
    motivo: motivoAjuste;
    usuarioId: string;
    productoId: string;
}

export interface categoria {
    id: string;
    nombre: string;
}