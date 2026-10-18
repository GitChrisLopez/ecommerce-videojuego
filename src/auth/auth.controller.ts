import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { InicioSesionDto } from './dto/inicio-sesion.dto.js';
import { RegistroDto } from './dto/registro.dto.js';

@Controller('auth')
export class AuthController {
    constructor(private readonly auth: AuthService) {}

    @Post('register')
    registrar(@Body() dto: RegistroDto) {
        return this.auth.registrar(dto);
    }

    @Post('login')
    iniciarSesion(@Body() dto: InicioSesionDto) {
        return this.auth.iniciarSesion(dto);
    }
}
