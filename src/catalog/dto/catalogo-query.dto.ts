import { Transform, Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class CatalogoQueryDto {
    @IsOptional()
    @IsString()
    @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
    texto?: string;

    @IsOptional()
    @IsString()
    categoriaId?: string;

    @IsOptional()
    @IsString()
    generoId?: string;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(0)
    precioMinimoCentavos?: number;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(0)
    precioMaximoCentavos?: number;

    @IsOptional()
    @IsIn(['NOMBRE_ASC', 'PRECIO_ASC', 'PRECIO_DESC'])
    ordenarPor?: 'NOMBRE_ASC' | 'PRECIO_ASC' | 'PRECIO_DESC';

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    pagina?: number;

    @IsOptional()
    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(100)
    limite?: number;
}
