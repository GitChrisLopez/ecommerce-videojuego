import { inject, Injectable } from '@angular/core';
import { ApiClient } from '../../core/api/api-client.service';
import type { Product, Summary } from '../../core/api/models';
@Injectable({ providedIn: 'root' })
export class DashboardApi {
  private readonly api = inject(ApiClient);
  summary(from?: string, to?: string): Promise<Summary> { return this.api.get('/admin/summary', { desde: from, hasta: to }); }
  products(): Promise<Product[]> { return this.api.get('/products/admin'); }
}
