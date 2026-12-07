import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiClient } from '../../core/api/api-client.service';
import type { Carrito, ItemCarrito } from '../../core/api/api-models';

@Injectable({ providedIn: 'root' })
export class CartService {
  private readonly api = inject(ApiClient);

  getCart(): Observable<Carrito> {
    return this.api.get<Carrito>('/cart');
  }

  addItem(item: ItemCarrito): Observable<Carrito> {
    return this.api.post<Carrito>('/cart/items', item);
  }

  updateItem(productId: string, item: ItemCarrito): Observable<Carrito> {
    return this.api.patch<Carrito>(`/cart/items/${encodeURIComponent(productId)}`, item);
  }

  removeItem(productId: string): Observable<Carrito> {
    return this.api.delete<Carrito>(`/cart/items/${encodeURIComponent(productId)}`);
  }
}
