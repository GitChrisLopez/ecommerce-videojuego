import { ConflictException, Inject, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { compare, hash } from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { TIENDA_REPOSITORY } from '../infra/tienda-repository.token.js';
import type { TiendaRepository } from '../dominio/tienda.repository.js';
import type { Usuario } from '../dominio/entidades.js';
import type { CredencialEmitida, UsuarioAutenticado } from './auth.types.js';
import type { InicioSesionDto } from './dto/inicio-sesion.dto.js';
import type { RegistroDto } from './dto/registro.dto.js';

const DURACION_CREDENCIAL_MS = 60 * 60 * 1000;

function publico(usuario: Usuario): UsuarioAutenticado {
    return { id: usuario.id, correo: usuario.correo, nombre: usuario.nombre, rol: usuario.rol };
}

@Injectable()
export class AuthService {
    constructor(
        @Inject(TIENDA_REPOSITORY) private readonly repo: TiendaRepository,
        private readonly config: ConfigService,
    ) {}

    async registrar(dto: RegistroDto): Promise<CredencialEmitida> {
        const correo = dto.correo.trim().toLowerCase();
        if (await this.repo.buscarUsuarioPorCorreo(correo)) {
            throw new ConflictException('Ya existe una cuenta con ese correo.');
        }
        const usuario = await this.repo.crearUsuario({
            nombre: dto.nombre.trim(),
            correo,
            telefono: dto.telefono.trim(),
            passwordHash: await hash(dto.password, 12),
            rol: 'CLIENTE',
        });
        return this.emitirCredencial(usuario);
    }

    async iniciarSesion(dto: InicioSesionDto): Promise<CredencialEmitida> {
        const usuario = await this.repo.buscarUsuarioPorCorreo(dto.correo.trim().toLowerCase());
        if (!usuario || !(await compare(dto.password, usuario.passwordHash))) {
            throw new UnauthorizedException('Correo o contraseña incorrectos.');
        }
        return this.emitirCredencial(usuario);
    }

    private emitirCredencial(usuario: Usuario): CredencialEmitida {
        const emitida = Date.now();
        const expiresAt = new Date(emitida + DURACION_CREDENCIAL_MS);
        const accessToken = jwt.sign(
            { sub: usuario.id },
            this.config.getOrThrow<string>('JWT_SECRET'),
            { expiresIn: '60m', algorithm: 'HS256' },
        );
        return { accessToken, tokenType: 'Bearer', expiresAt: expiresAt.toISOString(), usuario: publico(usuario) };
    }
}
