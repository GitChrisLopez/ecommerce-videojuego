import { TiendaRepository, nuevaOrden } from '../dominio/tienda.repository.js';
import { Producto, Usuario, Orden, BibliotecaItem } from '../dominio/entidades.js';

export class TiendaMemoriaRepository implements TiendaRepository {
    private usuarios: Usuario[] = [
        { 
            id: 'usr-1', 
            nombre: 'Cliente Prueba', 
            correo: 'cliente@itson.mx', 
            rol: 'CLIENTE' 
        },
        
        { id: 'usr-2', 
            nombre: 'Admin Prueba', 
            correo: 'admin@itson.mx', 
            rol: 'ADMINISTRADOR' 
        }
    ];

    private productos: Producto[] = [
        // Producto valido y con stock
        { 
            id: 'prod-1', 
            nombre: 'Elden Ring', 
            descripcion: 'Juego RPG', 
            precioCentavos: 120000, stock: 10, 
            umbralStockBajo: 2, activo: true, 
            imagenes: [], 
            key: 'ER-KEY-1', 
            categoriaId: 'cat-1' 
        },
        
        // Producto sin stock
        { 
            id: 'prod-2', 
            nombre: 'Undertale', 
            descripcion: 'RPG', 
            precioCentavos: 30000, stock: 0, 
            umbralStockBajo: 1, 
            activo: true, 
            imagenes: [], 
            key: 'HK-KEY-1', 
            categoriaId: 'cat-2' },
        
        // Producto inactivo
        { 
            id: 'prod-3', 
            nombre: 'GTA 6', 
            descripcion: 'Juego increible', 
            precioCentavos: 80000, 
            stock: 5, 
            umbralStockBajo: 2, 
            activo: false, 
            imagenes: [], 
            key: 'CP-KEY-1', 
            categoriaId: 'cat-1' }
    ];

    private ordenes: Orden[] = [];
    private biblioteca: BibliotecaItem[] = [];

    async buscarUsuarioPorId(id: string): Promise<Usuario | null> {
        return this.usuarios.find(u => u.id === id) || null;
    }

    async buscarProductoPorId(id: string): Promise<Producto | null> {
        return this.productos.find(p => p.id === id) || null;
    }

    async actualizarProducto(producto: Producto): Promise<Producto> {
        const indice = this.productos.findIndex(p => p.id === producto.id);
        if (indice !== -1) {
            this.productos[indice] = producto;
        }
        return producto;
    }

    async guardarOrden(orden: nuevaOrden): Promise<Orden> {
        const nueva: Orden = {
            ...orden,
            id: `ord-${Date.now()}` // Se genera un ID en memoria
        };
        this.ordenes.push(nueva);
        return nueva;
    }

    async guardarItemBiblioteca(item: BibliotecaItem): Promise<void> {
        this.biblioteca.push(item);
    }
}