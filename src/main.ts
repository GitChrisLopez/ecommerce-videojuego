import 'reflect-metadata';
import 'dotenv/config';
import { HttpAdapterHost, NestFactory } from '@nestjs/core';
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
    const app = await NestFactory.create(AppModule);
    const config = app.get(ConfigService);
    app.use(requestLogger);
    app.enableCors({
        origin: config.getOrThrow<string>('FRONTEND_ORIGIN'),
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
