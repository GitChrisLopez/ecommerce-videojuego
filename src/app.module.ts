import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { validateEnvironment } from './config/env.validation.js';
import { PersistenceModule } from './infra/persistence.module.js';

@Module({
    imports: [ConfigModule.forRoot({ isGlobal: true, validate: validateEnvironment }), PersistenceModule],
    controllers: [AppController],
    providers: [AppService],
})
export class AppModule {}
