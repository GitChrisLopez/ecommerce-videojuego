import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { InicioSesionDto } from './dto/inicio-sesion.dto.js';
import { RegistroDto } from './dto/registro.dto.js';
import { ApiOperation, ApiTags } from '@nestjs/swagger';

@Controller('auth')
@ApiTags('Autenticación')
export class AuthController {
    constructor(private readonly auth: AuthService) {}

    @Post('register')
    @ApiOperation({ summary: 'Registrar una cuenta cliente' })
    registrar(@Body() dto: RegistroDto) {
        return this.auth.registrar(dto);
    }

    @Post('login')
    @ApiOperation({ summary: 'Iniciar sesión y recibir una credencial Bearer por 60 minutos' })
    iniciarSesion(@Body() dto: InicioSesionDto) {
        return this.auth.iniciarSesion(dto);
    }
}
