import { Module } from '@nestjs/common';
import { PersistenceModule } from '../infra/persistence.module.js';
import { AuthController } from './auth.controller.js';
import { AuthGuard } from './auth.guard.js';
import { AuthService } from './auth.service.js';
import { RolesGuard } from './roles.guard.js';
import { UsersController } from '../users/users.controller.js';

@Module({
    imports: [PersistenceModule],
    controllers: [AuthController, UsersController],
    providers: [AuthService, AuthGuard, RolesGuard],
    exports: [AuthGuard, RolesGuard, AuthService],
})
export class AuthModule {}
