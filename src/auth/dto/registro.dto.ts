import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class RegistroDto {
    @IsString()
    @MinLength(2)
    @MaxLength(100)
    nombre!: string;

    @IsEmail()
    @MaxLength(254)
    correo!: string;

    @IsString()
    @MinLength(7)
    @MaxLength(30)
    telefono!: string;

    @IsString()
    @MinLength(10)
    @MaxLength(128)
    password!: string;
}
