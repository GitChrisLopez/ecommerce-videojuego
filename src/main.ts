import 'reflect-metadata';
import 'dotenv/config';
import path from 'node:path';
import { mkdirSync } from 'node:fs';
import { HttpAdapterHost, NestFactory } from '@nestjs/core';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { ValidationPipe } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module.js';
import { AllExceptionsFilter } from './http/all-exceptions.filter.js';
import { ResponseInterceptor } from './http/response.interceptor.js';
import { prepararArchivoSqlite } from './config/sqlite-database.js';
import { requestLogger } from './http/request-logger.middleware.js';

async function bootstrap(): Promise<void> {
    if (process.env.DATABASE_URL?.startsWith('file:')) {
        process.env.DATABASE_URL = prepararArchivoSqlite(process.env.DATABASE_URL);
    }
    const app = await NestFactory.create<NestExpressApplication>(AppModule);
    const config = app.get(ConfigService);
    const uploadsDirectory = path.resolve(config.getOrThrow<string>('UPLOADS_DIR'));
    mkdirSync(uploadsDirectory, { recursive: true });
    app.useStaticAssets(uploadsDirectory, { prefix: '/uploads/' });
    app.use(requestLogger);
    app.enableCors({
        origin: config.getOrThrow<string[]>('FRONTEND_ORIGINS'),
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization'],
    });
    app.useGlobalPipes(new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
        forbidUnknownValues: true,
    }));
    app.useGlobalInterceptors(new ResponseInterceptor());
    app.useGlobalFilters(new AllExceptionsFilter(app.get(HttpAdapterHost)));
    const documento = SwaggerModule.createDocument(app, new DocumentBuilder()
        .setTitle('API Tienda Digital de Videojuegos')
        .setDescription('Catálogo, inventario de keys, carrito, compras digitales y administración.')
        .setVersion('1.0.0')
        .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' })
        .build());
    SwaggerModule.setup('docs', app, documento, { swaggerOptions: { persistAuthorization: true } });
    await app.listen(process.env.PORT ?? 3000);
}

void bootstrap();
