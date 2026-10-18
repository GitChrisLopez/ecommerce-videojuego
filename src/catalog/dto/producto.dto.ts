import { Type } from 'class-transformer';
import {
    ArrayMaxSize,
    IsArray,
    IsBoolean,
    IsInt,
    IsOptional,
    IsString,
    IsUrl,
    MaxLength,
    Min,
    MinLength,
    ValidateNested,
} from 'class-validator';

export class ClasificacionEdadDto {
    @IsString()
    @MinLength(1)
    @MaxLength(40)
    sistema!: string;

    @IsString()
    @MinLength(1)
    @MaxLength(40)
    valor!: string;
}

export class CrearProductoDto {
    @IsString()
    @MinLength(2)
    @MaxLength(160)
    nombre!: string;

    @IsString()
    @MinLength(1)
    @MaxLength(5000)
    descripcion!: string;

    @IsInt()
    @Min(1)
    precioCentavos!: number;

    @IsOptional()
    @IsInt()
    @Min(0)
    umbralStockBajo?: number;

    @IsOptional()
    @IsBoolean()
    activo?: boolean;

    @IsArray()
    @ArrayMaxSize(10)
    @IsUrl({}, { each: true })
    imagenes!: string[];

    @ValidateNested()
    @Type(() => ClasificacionEdadDto)
    clasificacionEdad!: ClasificacionEdadDto;

    @IsArray()
    @ArrayMaxSize(30)
    @IsString({ each: true })
    categoriaIds!: string[];

    @IsArray()
    @ArrayMaxSize(30)
    @IsString({ each: true })
    generoIds!: string[];
}

export class ActualizarProductoDto {
    @IsOptional()
    @IsString()
    @MinLength(2)
    @MaxLength(160)
    nombre?: string;

    @IsOptional()
    @IsString()
    @MinLength(1)
    @MaxLength(5000)
    descripcion?: string;

    @IsOptional()
    @IsInt()
    @Min(1)
    precioCentavos?: number;

    @IsOptional()
    @IsInt()
    @Min(0)
    umbralStockBajo?: number;

    @IsOptional()
    @IsBoolean()
    activo?: boolean;

    @IsOptional()
    @IsArray()
    @ArrayMaxSize(10)
    @IsUrl({}, { each: true })
    imagenes?: string[];

    @IsOptional()
    @ValidateNested()
    @Type(() => ClasificacionEdadDto)
    clasificacionEdad?: ClasificacionEdadDto;

    @IsOptional()
    @IsArray()
    @ArrayMaxSize(30)
    @IsString({ each: true })
    categoriaIds?: string[];

    @IsOptional()
    @IsArray()
    @ArrayMaxSize(30)
    @IsString({ each: true })
    generoIds?: string[];
}
