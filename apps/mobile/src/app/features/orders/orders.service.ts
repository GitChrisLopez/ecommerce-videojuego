import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiClient } from '../../core/api/api-client.service';
import type { Orden, OrdenDetalle } from '../../core/api/api-models';

@Injectable({ providedIn: 'root' })
export class OrdersService {
  private readonly api = inject(ApiClient);

  list(): Observable<Orden[]> {
    return this.api.get<Orden[]>('/orders');
  }

  detail(id: string): Observable<OrdenDetalle> {
    return this.api.get<OrdenDetalle>(`/orders/${encodeURIComponent(id)}`);
  }
}
