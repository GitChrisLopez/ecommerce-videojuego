import { inject, Injectable } from '@angular/core';
import { ApiClient } from '../../core/api/api-client.service';
import type { Product, ProductInput, TaxonomyItem, UploadedImage } from '../../core/api/models';
@Injectable({ providedIn: 'root' })
export class ProductsApi {
  private readonly api = inject(ApiClient);
  list(): Promise<Product[]> { return this.api.get('/products/admin'); }
  detail(id: string): Promise<Product> { return this.api.get(`/products/admin/${encodeURIComponent(id)}`); }
  categories(): Promise<TaxonomyItem[]> { return this.api.get('/categories'); }
  genres(): Promise<TaxonomyItem[]> { return this.api.get('/genres'); }
  create(body: ProductInput): Promise<Product> { return this.api.post('/products', body); }
  update(id: string, body: Partial<ProductInput>): Promise<Product> { return this.api.patch(`/products/${encodeURIComponent(id)}`, body); }
  upload(file: File): Promise<UploadedImage> { return this.api.upload('/uploads/images', file); }
}
