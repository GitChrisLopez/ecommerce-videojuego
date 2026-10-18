import type { Rol } from '../dominio/entidades.js';

export interface UsuarioAutenticado {
    id: string;
    correo: string;
    nombre: string;
    rol: Rol;
}

export interface CredencialEmitida {
    accessToken: string;
    tokenType: 'Bearer';
    expiresAt: string;
    usuario: UsuarioAutenticado;
}
