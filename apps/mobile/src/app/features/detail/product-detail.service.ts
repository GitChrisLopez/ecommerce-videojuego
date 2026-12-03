import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiClient } from '../../core/api/api-client.service';
import type { Categoria, Genero, Producto, CrearResena, Resena } from '../../core/api/api-models';

@Injectable({ providedIn: 'root' })
export class ProductDetailService {
  private readonly api = inject(ApiClient);

  product(id: string): Observable<Producto> {
    return this.api.get<Producto>(`/products/${encodeURIComponent(id)}`);
  }

  categories(): Observable<Categoria[]> {
    return this.api.get<Categoria[]>('/categories');
  }

  genres(): Observable<Genero[]> {
    return this.api.get<Genero[]>('/genres');
  }

  reviews(productId: string): Observable<Resena[]> {
    return this.api.get<Resena[]>('/reviews', { productoId: productId });
  }

  createReview(review: CrearResena): Observable<Resena> {
    return this.api.post<Resena>('/reviews', review);
  }
}
