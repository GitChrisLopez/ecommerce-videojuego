import { Injectable, inject } from '@angular/core';
import { ApiClient } from '../../core/api/api-client.service';
import type { Order, OrderDetail, OrderState } from '../../core/api/models';

@Injectable({ providedIn: 'root' })
export class OrdersService {
  private readonly api = inject(ApiClient);

  list(filters: { estado?: OrderState; desde?: string; hasta?: string; correoCliente?: string } = {}): Promise<Order[]> { return this.api.get('/orders', filters); }

  detail(id: string): Promise<OrderDetail> { return this.api.get(`/orders/${encodeURIComponent(id)}`); }
}
