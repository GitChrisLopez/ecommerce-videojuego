export class productoInactivoError extends Error {
    constructor(productoId: string) {
        super(`El producto con ID ${productoId} está inactivo y no se puede agregar al carrito.`);
    }
}

export class stockInsuficienteError extends Error {
    constructor(productoId: string, stockDisponible: number) {
        super(`Stock insuficiente para el producto con ID ${productoId}. Stock disponible: ${stockDisponible}.`);
    }
}

export class carritoVacioError extends Error {
    constructor() {
        super(`El carrito está vacío y no se puede procesar la orden.`);
    }
}

export class usuarioNoEncontradoError extends Error {
    constructor(usuarioId: string) {
        super(`No se encontró un usuario con el ID ${usuarioId}.`);
    }
}

export class productoNoEncontradoError extends Error {
    constructor(productoId: string) {
        super(`No se encontró un producto con el ID ${productoId}.`);
    }
}

export class ordenNoEncontradaError extends Error {
    constructor(ordenId: string) {
        super(`No se encontró una orden con el ID ${ordenId}.`);
    }
}

export class usuarioNoAutorizadoError extends Error {
    constructor(usuarioId: string) {
        super(`El usuario con ID ${usuarioId} no está autorizado para realizar esta acción.`);
    }
}