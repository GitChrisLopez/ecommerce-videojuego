export class ProductoInactivoError extends Error {
    constructor(productoId: string) {
        super(`El producto con ID ${productoId} está inactivo y no se puede comprar.`);
        this.name = 'ProductoInactivoError';
    }
}

export class StockInsuficienteError extends Error {
    constructor(productoId: string, keysDisponibles: number) {
        super(`Keys insuficientes para el producto con ID ${productoId}. Disponibles: ${keysDisponibles}.`);
        this.name = 'StockInsuficienteError';
    }
}

export class CarritoVacioError extends Error {
    constructor() {
        super('El carrito está vacío y no se puede procesar la orden.');
        this.name = 'CarritoVacioError';
    }
}

export class UsuarioNoEncontradoError extends Error {
    constructor(usuarioId: string) {
        super(`No se encontró un usuario con el ID ${usuarioId}.`);
        this.name = 'UsuarioNoEncontradoError';
    }
}

export class ProductoNoEncontradoError extends Error {
    constructor(productoId: string) {
        super(`No se encontró un producto con el ID ${productoId}.`);
        this.name = 'ProductoNoEncontradoError';
    }
}

export class UsuarioNoAutorizadoError extends Error {
    constructor(usuarioId: string) {
        super(`El usuario con ID ${usuarioId} no está autorizado para realizar esta acción.`);
        this.name = 'UsuarioNoAutorizadoError';
    }
}

export class MetodoPagoNoDisponibleError extends Error {
    constructor(metodoPagoId: string) {
        super(`El método de pago ${metodoPagoId} no existe, no está activo o no pertenece al usuario.`);
        this.name = 'MetodoPagoNoDisponibleError';
    }
}

export class PagoRechazadoError extends Error {
    constructor(motivo: string) {
        super(`El pago fue rechazado: ${motivo}`);
        this.name = 'PagoRechazadoError';
    }
}

export class CompraRequeridaParaResenarError extends Error {
    constructor(usuarioId: string, productoId: string) {
        super(`El usuario ${usuarioId} debe completar una compra aprobada del producto ${productoId} antes de reseñarlo.`);
        this.name = 'CompraRequeridaParaResenarError';
    }
}

export class CalificacionInvalidaError extends Error {
    constructor(calificacion: number) {
        super(`La calificación ${calificacion} debe ser un número entero entre 1 y 5.`);
        this.name = 'CalificacionInvalidaError';
    }
}

export class CantidadInvalidaError extends Error {
    constructor(cantidad: number) {
        super(`La cantidad ${cantidad} debe ser un entero positivo.`);
        this.name = 'CantidadInvalidaError';
    }
}
