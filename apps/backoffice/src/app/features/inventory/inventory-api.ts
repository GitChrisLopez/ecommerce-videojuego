import { inject, Injectable } from '@angular/core';
import { ApiClient } from '../../core/api/api-client.service';
import type { InventoryAdjustment, Product } from '../../core/api/models';
export interface AdjustmentInput { productoId: string; variacion: number; motivo: 'STOCK' | 'MERMA' | 'CORRECCION'; clavesNuevas?: string[] }
@Injectable({ providedIn: 'root' })
export class InventoryApi {
  private readonly api = inject(ApiClient);
  products(): Promise<Product[]> { return this.api.get('/products/admin'); }
  adjustments(productId?: string): Promise<InventoryAdjustment[]> { return this.api.get('/inventory/adjustments', { productoId: productId || undefined }); }
  adjust(input: AdjustmentInput): Promise<unknown> { return this.api.post('/inventory/adjustments', input); }
}
