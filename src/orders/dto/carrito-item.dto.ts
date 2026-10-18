import { Type } from 'class-transformer';
import { IsInt, IsString, Max, Min } from 'class-validator';

export class CarritoItemDto {
    @IsString()
    productoId!: string;

    @Type(() => Number)
    @IsInt()
    @Min(1)
    @Max(100)
    cantidad!: number;
}
