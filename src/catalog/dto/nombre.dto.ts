import { IsString, MaxLength, MinLength } from 'class-validator';

export class NombreDto {
    @IsString()
    @MinLength(2)
    @MaxLength(80)
    nombre!: string;
}
