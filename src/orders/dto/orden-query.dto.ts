import { Transform } from 'class-transformer';
import { IsDateString, IsIn, IsOptional, IsString } from 'class-validator';

export class OrdenQueryDto {
    @IsOptional()
    @IsIn(['PENDIENTE_PAGO', 'COMPLETADA', 'CANCELADA'])
    estado?: 'PENDIENTE_PAGO' | 'COMPLETADA' | 'CANCELADA';

    @IsOptional()
    @IsDateString()
    desde?: string;

    @IsOptional()
    @IsDateString()
    hasta?: string;

    @IsOptional()
    @IsString()
    @Transform(({ value }) => typeof value === 'string' ? value.trim() : value)
    correoCliente?: string;
}
