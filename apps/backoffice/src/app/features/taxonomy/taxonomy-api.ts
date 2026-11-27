import { inject, Injectable } from '@angular/core';
import { ApiClient } from '../../core/api/api-client.service';
import type { TaxonomyItem } from '../../core/api/models';
@Injectable({ providedIn: 'root' })
export class TaxonomyApi {
  private readonly api = inject(ApiClient);
  list(kind: 'categories' | 'genres'): Promise<TaxonomyItem[]> { return this.api.get(`/${kind}`); }
  create(kind: 'categories' | 'genres', nombre: string): Promise<TaxonomyItem> { return this.api.post(`/${kind}`, { nombre }); }
  update(kind: 'categories' | 'genres', id: string, nombre: string): Promise<TaxonomyItem> { return this.api.patch(`/${kind}/${encodeURIComponent(id)}`, { nombre }); }
  delete(kind: 'categories' | 'genres', id: string): Promise<{ eliminado: true }> { return this.api.delete(`/${kind}/${encodeURIComponent(id)}`); }
}
