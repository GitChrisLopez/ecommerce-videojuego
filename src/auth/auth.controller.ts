import { Body, Controller, Post } from '@nestjs/common';
import { AuthService } from './auth.service.js';
import { InicioSesionDto } from './dto/inicio-sesion.dto.js';
import { RegistroDto } from './dto/registro.dto.js';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiFailureResponse, ApiSuccessResponse, ApiCredencialDto } from '../http/swagger-contracts.js';

@Controller('auth')
@ApiTags('Autenticación')
export class AuthController {
    constructor(private readonly auth: AuthService) {}

    @Post('register')
    @ApiOperation({ summary: 'Registrar una cuenta cliente' })
    @ApiSuccessResponse(ApiCredencialDto, 201)
    @ApiFailureResponse(400)
    @ApiFailureResponse(409)
    registrar(@Body() dto: RegistroDto) {
        return this.auth.registrar(dto);
    }

    @Post('login')
    @ApiOperation({ summary: 'Iniciar sesión y recibir una credencial Bearer por 60 minutos' })
    @ApiSuccessResponse(ApiCredencialDto, 201)
    @ApiFailureResponse(400)
    @ApiFailureResponse(401)
    iniciarSesion(@Body() dto: InicioSesionDto) {
        return this.auth.iniciarSesion(dto);
    }
}
