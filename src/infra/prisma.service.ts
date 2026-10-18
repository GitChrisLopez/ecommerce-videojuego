import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
    private conectado = false;

    constructor(private readonly config: ConfigService) {
        super({ datasourceUrl: config.getOrThrow<string>('DATABASE_URL') });
    }

    async onModuleInit(): Promise<void> {
        if (this.config.get<string>('PERSISTENCE_ADAPTER') === 'memory') return;
        await this.$connect();
        this.conectado = true;
    }

    async onModuleDestroy(): Promise<void> {
        if (this.conectado) await this.$disconnect();
    }
}
