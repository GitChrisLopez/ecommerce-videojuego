import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { PersistenceModule } from '../infra/persistence.module.js';
import { ProcesadorPagoSimulado } from '../infra/procesador-pago-simulado.js';
import { PROCESADOR_PAGO } from '../dominio/procesador-pago.js';
import { CheckoutService } from '../checkout.service.js';
import { CartController } from './cart.controller.js';
import { CartService } from './cart.service.js';
import { OrdersController } from './orders.controller.js';
import { PaymentMethodsController, PaymentsController } from './payments.controller.js';
import { ReviewsController } from './reviews.controller.js';

@Module({
    imports: [AuthModule, PersistenceModule],
    controllers: [CartController, OrdersController, PaymentMethodsController, PaymentsController, ReviewsController],
    providers: [
        CartService,
        CheckoutService,
        ProcesadorPagoSimulado,
        { provide: PROCESADOR_PAGO, useExisting: ProcesadorPagoSimulado },
    ],
    exports: [CheckoutService],
})
export class OrdersModule {}
