import { IsDateString, IsOptional } from 'class-validator';

export class ResumenQueryDto {
    @IsOptional()
    @IsDateString()
    desde?: string;

    @IsOptional()
    @IsDateString()
    hasta?: string;
}
