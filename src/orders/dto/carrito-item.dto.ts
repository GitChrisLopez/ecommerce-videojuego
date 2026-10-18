import { Type } from 'class-transformer';
import { IsInt, IsString, Max, Min, MinLength } from 'class-validator';

export class CarritoItemDto {
    @IsString()
    @MinLength(1)
    productoId!: string;

    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(100)
    cantidad!: number;
}
