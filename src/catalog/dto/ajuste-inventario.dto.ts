import { ArrayMaxSize, IsArray, IsIn, IsInt, IsOptional, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';

export class AjusteInventarioDto {
    @IsString()
    @MinLength(1)
    productoId!: string;

    @IsInt()
    @Min(-1000)
    @Max(1000)
    variacion!: number;

    @IsIn(['STOCK', 'MERMA', 'CORRECCION'])
    motivo!: 'STOCK' | 'MERMA' | 'CORRECCION';

    @IsOptional()
    @IsArray()
    @ArrayMaxSize(1000)
    @IsString({ each: true })
    @MaxLength(120, { each: true })
    clavesNuevas?: string[];
}
