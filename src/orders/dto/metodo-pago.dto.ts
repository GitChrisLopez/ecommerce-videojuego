import { IsBoolean, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CrearMetodoPagoDto {
    @IsString()
    @MinLength(2)
    @MaxLength(80)
    nombre!: string;
}

export class ActualizarMetodoPagoDto {
    @IsOptional()
    @IsString()
    @MinLength(2)
    @MaxLength(80)
    nombre?: string;

    @IsOptional()
    @IsBoolean()
    activo?: boolean;
}
