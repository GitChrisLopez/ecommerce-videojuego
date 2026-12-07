import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from './prisma.service.js';
import { TiendaMemoriaRepository } from './tienda-memoria.repository.js';
import { TiendaPrismaRepository } from './tienda-prisma.repository.js';
import { TIENDA_REPOSITORY } from '../dominio/tienda.repository.js';

@Module({
    providers: [
        PrismaService,
        TiendaMemoriaRepository,
        TiendaPrismaRepository,
        {
            provide: TIENDA_REPOSITORY,
            useFactory: (
                config: ConfigService,
                memoria: TiendaMemoriaRepository,
                prisma: TiendaPrismaRepository,
            ) => config.get<string>('PERSISTENCE_ADAPTER') === 'memory' ? memoria : prisma,
            inject: [ConfigService, TiendaMemoriaRepository, TiendaPrismaRepository],
        },
    ],
    exports: [TIENDA_REPOSITORY],
})
export class PersistenceModule {}
