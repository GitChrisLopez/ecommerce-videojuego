import { applyDecorators, Type } from '@nestjs/common';
import {
    ApiExtraModels,
    ApiProperty,
    ApiPropertyOptional,
    ApiResponse,
    getSchemaPath,
} from '@nestjs/swagger';

export class ApiSuccessEnvelopeDto {
    @ApiProperty({ type: Boolean, enum: [true] })
    success!: true;

    @ApiProperty()
    data!: unknown;
}

export class ApiErrorDto {
    @ApiProperty()
    code!: string;

    @ApiProperty()
    message!: string;

    @ApiPropertyOptional({
        oneOf: [
            { type: 'array', items: { type: 'string' } },
            { type: 'object', additionalProperties: true },
        ],
    })
    details?: unknown;
}

export class ApiFailureEnvelopeDto {
    @ApiProperty({ type: Boolean, enum: [false] })
    success!: false;

    @ApiProperty({ type: ApiErrorDto })
    error!: ApiErrorDto;
}

export function ApiSuccessResponse(model: Type<unknown>, status = 200): MethodDecorator {
    return applyDecorators(
        ApiExtraModels(ApiSuccessEnvelopeDto, model),
        ApiResponse({
            status,
            schema: {
                type: 'object',
                required: ['success', 'data'],
                properties: {
                    success: { type: 'boolean', enum: [true] },
                    data: { $ref: getSchemaPath(model) },
                },
            },
        }),
    );
}

export function ApiSuccessArrayResponse(model: Type<unknown>, status = 200): MethodDecorator {
    return applyDecorators(
        ApiExtraModels(ApiSuccessEnvelopeDto, model),
        ApiResponse({
            status,
            schema: {
                type: 'object',
                required: ['success', 'data'],
                properties: {
                    success: { type: 'boolean', enum: [true] },
                    data: { type: 'array', items: { $ref: getSchemaPath(model) } },
                },
            },
        }),
    );
}

export function ApiFailureResponse(status: number): MethodDecorator {
    return applyDecorators(
        ApiExtraModels(ApiFailureEnvelopeDto, ApiErrorDto),
        ApiResponse({ status, schema: { $ref: getSchemaPath(ApiFailureEnvelopeDto) } }),
    );
}

export class ApiUsuarioDto {
    @ApiProperty() id!: string;
    @ApiProperty() nombre!: string;
    @ApiProperty() correo!: string;
    @ApiPropertyOptional() telefono?: string;
    @ApiProperty({ enum: ['ADMINISTRADOR', 'CLIENTE'] }) rol!: 'ADMINISTRADOR' | 'CLIENTE';
}

export class ApiCredencialDto {
    @ApiProperty() accessToken!: string;
    @ApiProperty({ enum: ['Bearer'] }) tokenType!: 'Bearer';
    @ApiProperty({ format: 'date-time' }) expiresAt!: string;
    @ApiProperty({ type: ApiUsuarioDto }) usuario!: ApiUsuarioDto;
}

export class ApiClasificacionEdadDto {
    @ApiProperty() sistema!: string;
    @ApiProperty() valor!: string;
}

export class ApiProductoDto {
    @ApiProperty() id!: string;
    @ApiProperty() nombre!: string;
    @ApiProperty() descripcion!: string;
    @ApiProperty() precioCentavos!: number;
    @ApiProperty() umbralStockBajo!: number;
    @ApiProperty() activo!: boolean;
    @ApiProperty({ type: [String] }) imagenes!: string[];
    @ApiProperty({ type: ApiClasificacionEdadDto }) clasificacionEdad!: ApiClasificacionEdadDto;
    @ApiProperty({ type: [String] }) categoriaIds!: string[];
    @ApiProperty({ type: [String] }) generoIds!: string[];
    @ApiProperty() keysDisponibles!: number;
}

export class ApiProductoCatalogoDto {
    @ApiProperty({ type: [ApiProductoDto] }) elementos!: ApiProductoDto[];
    @ApiProperty() total!: number;
    @ApiProperty() pagina!: number;
    @ApiProperty() limite!: number;
}

export class ApiCategoriaDto {
    @ApiProperty() id!: string;
    @ApiProperty() nombre!: string;
}

export class ApiGeneroDto {
    @ApiProperty() id!: string;
    @ApiProperty() nombre!: string;
}

export class ApiCarritoItemDto {
    @ApiProperty() productoId!: string;
    @ApiProperty() nombre!: string;
    @ApiProperty() precioCentavos!: number;
    @ApiProperty() cantidad!: number;
    @ApiProperty() subtotalCentavos!: number;
    @ApiProperty() keysDisponibles!: number;
}

export class ApiCarritoDto {
    @ApiProperty() id!: string;
    @ApiProperty({ type: [ApiCarritoItemDto] }) items!: ApiCarritoItemDto[];
    @ApiProperty() subtotalCentavos!: number;
}

export class ApiMetodoPagoDto {
    @ApiProperty() id!: string;
    @ApiProperty() nombre!: string;
    @ApiProperty({ enum: ['SIMULADO'] }) tipo!: 'SIMULADO';
    @ApiProperty() activo!: boolean;
}

export class ApiDetalleOrdenDto {
    @ApiProperty() productoId!: string;
    @ApiProperty() nombreProducto!: string;
    @ApiProperty() precioUnitarioCentavos!: number;
    @ApiProperty() cantidad!: number;
    @ApiProperty() subtotalCentavos!: number;
}

export class ApiOrdenDto {
    @ApiProperty() id!: string;
    @ApiProperty() numero!: string;
    @ApiProperty({ format: 'date-time' }) fecha!: string;
    @ApiProperty({ enum: ['PENDIENTE_PAGO', 'COMPLETADA', 'CANCELADA'] })
    estado!: 'PENDIENTE_PAGO' | 'COMPLETADA' | 'CANCELADA';
    @ApiProperty() compradorNombre!: string;
    @ApiProperty() compradorCorreo!: string;
    @ApiProperty() totalCentavos!: number;
    @ApiProperty({ type: [ApiDetalleOrdenDto] }) detalles!: ApiDetalleOrdenDto[];
    @ApiProperty() usuarioId!: string;
}

export class ApiKeyDigitalDto {
    @ApiProperty() id!: string;
    @ApiProperty() productoId!: string;
    @ApiProperty() clave!: string;
    @ApiProperty({ enum: ['DISPONIBLE', 'VENDIDA', 'RETIRADA'] })
    estado!: 'DISPONIBLE' | 'VENDIDA' | 'RETIRADA';
    @ApiProperty({ nullable: true }) ordenId!: string | null;
}

export class ApiOrdenDetalleDto extends ApiOrdenDto {
    @ApiProperty({ type: [ApiKeyDigitalDto] }) keys!: ApiKeyDigitalDto[];
}

export class ApiPagoDto {
    @ApiProperty() id!: string;
    @ApiProperty() ordenId!: string;
    @ApiProperty() metodoPagoId!: string;
    @ApiProperty() importeCentavos!: number;
    @ApiProperty({ format: 'date-time' }) fecha!: string;
    @ApiProperty({ enum: ['APROBADO', 'RECHAZADO'] }) estado!: 'APROBADO' | 'RECHAZADO';
    @ApiProperty({ nullable: true }) motivoRechazo!: string | null;
}

export class ApiCheckoutDto {
    @ApiProperty({ type: ApiOrdenDto }) orden!: ApiOrdenDto;
    @ApiProperty({ type: ApiPagoDto }) pago!: ApiPagoDto;
    @ApiProperty({ type: [ApiKeyDigitalDto] }) keysAsignadas!: ApiKeyDigitalDto[];
}

export class ApiResenaDto {
    @ApiProperty() id!: string;
    @ApiProperty() usuarioId!: string;
    @ApiProperty() productoId!: string;
    @ApiProperty() calificacion!: number;
    @ApiProperty() comentario!: string;
    @ApiProperty({ format: 'date-time' }) fecha!: string;
}

export class ApiEliminadoDto {
    @ApiProperty({ enum: [true] }) eliminado!: true;
}

export class ApiCarritoVacioDto {
    @ApiProperty({ enum: [true] }) vacio!: true;
}
