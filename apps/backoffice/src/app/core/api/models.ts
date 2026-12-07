export interface ApiSuccess<T> { success: true; data: T }
export interface ApiFailure { success: false; error: { code: string; message: string; details?: unknown } }
export interface ApiCredential { accessToken: string; tokenType: 'Bearer'; expiresAt: string; usuario: AdminUser }
export interface AdminUser { id: string; nombre: string; correo: string; rol: 'ADMINISTRADOR' | 'CLIENTE' }
export interface AgeRating { sistema: string; valor: string }
export interface Product {
  id: string; nombre: string; descripcion: string; precioCentavos: number; umbralStockBajo: number;
  activo: boolean; imagenes: string[]; clasificacionEdad: AgeRating; categoriaIds: string[]; generoIds: string[]; keysDisponibles: number;
}
export interface ProductInput {
  nombre: string; descripcion: string; precioCentavos: number; umbralStockBajo: number; activo: boolean;
  imagenes: string[]; clasificacionEdad: AgeRating; categoriaIds: string[]; generoIds: string[];
}
export interface TaxonomyItem { id: string; nombre: string }
export type OrderState = 'PENDIENTE_PAGO' | 'COMPLETADA' | 'CANCELADA';
export interface OrderLine { productoId: string; nombreProducto: string; precioUnitarioCentavos: number; cantidad: number; subtotalCentavos: number }
export interface Order { id: string; numero: string; fecha: string; estado: OrderState; compradorNombre: string; compradorCorreo: string; totalCentavos: number; detalles: OrderLine[] }
export interface OrderDetail extends Order { keys: Array<{ clave: string; productoId: string; estado: string }> }
export interface InventoryAdjustment { id: string; fecha: string; variacion: number; motivo: 'STOCK' | 'MERMA' | 'CORRECCION'; usuarioId: string; productoId: string }
export interface Summary { ordenesPeriodo: number; ventasCentavos: number; productosStockBajo: number; productosMasVendidos: Array<{ productoId: string; nombre: string; unidades: number }> }
export interface UploadedImage { url: string }
