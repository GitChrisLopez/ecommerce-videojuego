import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import type { Catalogo, Categoria, FiltrosCatalogo, Genero } from '../../core/api/api-models';
import { ApiClient } from '../../core/api/api-client.service';

@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly api = inject(ApiClient);

  list(filters: FiltrosCatalogo): Observable<Catalogo> {
    return this.api.get<Catalogo>('/products', filters);
  }

  categories(): Observable<Categoria[]> {
    return this.api.get<Categoria[]>('/categories');
  }

  genres(): Observable<Genero[]> {
    return this.api.get<Genero[]>('/genres');
  }
}
