import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiClient } from '../../core/api/api-client.service';
import type { Checkout, MetodoPago } from '../../core/api/api-models';

@Injectable({ providedIn: 'root' })
export class CheckoutService {
  private readonly api = inject(ApiClient);

  paymentMethods(): Observable<MetodoPago[]> {
    return this.api.get<MetodoPago[]>('/payment-methods');
  }

  createSimulatedMethod(): Observable<MetodoPago> {
    return this.api.post<MetodoPago>('/payment-methods', { nombre: 'Pago simulado' });
  }

  checkout(metodoPagoId: string): Observable<Checkout> {
    return this.api.post<Checkout>('/orders', { metodoPagoId });
  }
}
