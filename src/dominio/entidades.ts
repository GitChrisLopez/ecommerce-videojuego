export interface Carrito {
    id: string;
    items: ItemCarrito[];
    usuarioId: string;
}

export interface ItemCarrito {
    cantidad: number;
    productoId: string;
}

export interface Producto {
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

export interface Usuario {
    id: string;
    nombre: string;
    correo: string;
    rol: Rol;
}

export interface DetalleOrden {
    nombreProducto: string;
    precioUnitarioCentavos: number;
    cantidad: number;
    subtotalCentavos: number;
    productoId: string;
}

export type EstadoOrden = 'PENDIENTE' | 'PROCESANDO' | 'ENVIADO' | 'ENTREGADO' | 'CANCELADO';

export interface Orden {
    id: string;
    numero: string;
    fecha: Date;
    estado: EstadoOrden;
    compradorNombre: string;
    compradorCorreo: string;
    direccionEnvio: string;
    contactoEnvio: string;
    totalCentavos: number;
    destinatario: string;
    detalles: DetalleOrden[];
    usuarioId: string;
}

export type MotivoAjuste = 'STOCK' | 'MERMA' | 'CORRECCION';

export interface AjusteInventario {
    id: string;
    fecha: Date;
    variacion: number;
    motivo: MotivoAjuste;
    usuarioId: string;
    productoId: string;
}

export interface Categoria {
    id: string;
    nombre: string;
}

export interface BibliotecaItem {
  usuarioId: string;
  productoId: string;
  keyAsignada: string;
}