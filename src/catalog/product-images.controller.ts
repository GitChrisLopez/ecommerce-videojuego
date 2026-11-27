import { BadRequestException, Controller, Post, UploadedFile, UseGuards, UseInterceptors, Req } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { randomUUID } from 'node:crypto';
import { mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { ConfigService } from '@nestjs/config';
import { AuthGuard } from '../auth/auth.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiProperty, ApiTags } from '@nestjs/swagger';
import { ApiFailureResponse, ApiSuccessResponse } from '../http/swagger-contracts.js';

const extensions: Record<string, string> = {
    'image/jpeg': '.jpg',
    'image/png': '.png',
    'image/webp': '.webp',
};

class ApiUploadedImageDto {
    @ApiProperty({ format: 'uri' }) url!: string;
}

interface UploadRequest {
    protocol: string;
    get(name: string): string | undefined;
}

@Controller('uploads/images')
@UseGuards(AuthGuard, RolesGuard)
@Roles('ADMINISTRADOR')
@ApiTags('Productos')
@ApiBearerAuth()
export class ProductImagesController {
    constructor(private readonly config: ConfigService) {}

    @Post()
    @ApiConsumes('multipart/form-data')
    @ApiBody({ schema: { type: 'object', required: ['file'], properties: { file: { type: 'string', format: 'binary' } } } })
    @ApiSuccessResponse(ApiUploadedImageDto, 201)
    @ApiFailureResponse(400)
    @ApiFailureResponse(401)
    @ApiFailureResponse(403)
    @ApiFailureResponse(413)
    @UseInterceptors(FileInterceptor('file', {
        storage: diskStorage({
            destination: (_request, _file, callback) => {
                const directory = path.resolve(process.env.UPLOADS_DIR?.trim() || 'uploads');
                mkdirSync(directory, { recursive: true });
                callback(null, directory);
            },
            filename: (_request, file, callback) => {
                const extension = extensions[file.mimetype];
                callback(null, `${randomUUID()}${extension ?? '.upload'}`);
            },
        }),
        limits: { fileSize: 5 * 1024 * 1024, files: 1 },
    }))
    subir(@UploadedFile() file: { filename: string; path: string; mimetype: string } | undefined, @Req() request: UploadRequest) {
        if (!file) throw new BadRequestException('Selecciona una imagen para subir.');
        const extension = extensions[file.mimetype];
        if (!extension) {
            rmSync(file.path, { force: true });
            throw new BadRequestException('Usa una imagen JPEG, PNG o WebP de hasta 5 MB.');
        }
        const host = request.get('host');
        if (!host) {
            rmSync(file.path, { force: true });
            throw new BadRequestException('No se pudo crear la dirección pública de la imagen.');
        }
        return { url: `${request.protocol}://${host}/uploads/${encodeURIComponent(file.filename)}` };
    }
}
