import { IsInt, IsString, Max, MaxLength, Min, MinLength } from 'class-validator';

export class CrearResenaHttpDto {
    @IsString()
    productoId!: string;

    @IsInt()
    @Min(1)
    @Max(5)
    calificacion!: number;

    @IsString()
    @MinLength(1)
    @MaxLength(2000)
    comentario!: string;
}

export class BuscarResenasQueryDto {
    @IsString()
    productoId!: string;
}
