import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { ProductsApi } from './products-api';
import type { Product, TaxonomyItem } from '../../core/api/models';
import { ServiceError } from '../../core/api/api-client.service';

@Component({ standalone: true, imports: [RouterLink], template: `
  <p class="breadcrumbs"><a routerLink="/productos">Productos</a><span>/</span><span>Detalle</span></p>
  @if (state === 'loading') { <div class="load-state"><span class="spinner"></span><p>Cargando el producto…</p></div> }
  @else if (state === 'not-found') { <div class="empty-state"><h2>No encontramos ese producto</h2><p>Puede haber sido eliminado o la dirección no es válida.</p><a class="button button-secondary" routerLink="/productos">Volver al catálogo</a></div> }
  @else if (state === 'error') { <div class="notice notice-error" role="alert">{{ error }} <button class="button button-quiet button-small" (click)="load()">Intentar otra vez</button></div> }
  @else if (product) {
    <section class="page-heading"><div><h1>{{ product.nombre }}</h1><p>Detalle del juego y su presencia en la tienda.</p></div><div class="page-actions"><a class="button button-secondary" routerLink="/productos">Volver</a><a class="button button-primary" [routerLink]="['/productos', product.id, 'editar']">Editar producto</a></div></section>
    <div class="detail-grid">
      <section class="panel"><div class="panel-head"><h2>Información del producto</h2><span [class]="product.activo ? 'status status-active' : 'status status-inactive'">{{ product.activo ? 'Activo en tienda' : 'Inactivo' }}</span></div><div class="panel-body">
        <div class="image-gallery">@for (image of product.imagenes; track image) { <img [src]="image" [alt]="'Imagen de ' + product.nombre"> } @empty { <div class="image-placeholder">Sin imágenes registradas</div> }</div>
        <dl class="details"><div><dt>Descripción</dt><dd>{{ product.descripcion }}</dd></div><div><dt>Precio</dt><dd class="money">{{ money(product.precioCentavos) }}</dd></div><div><dt>Clasificación</dt><dd>{{ product.clasificacionEdad.sistema }} {{ product.clasificacionEdad.valor }}</dd></div><div><dt>Stock disponible</dt><dd><strong>{{ product.keysDisponibles }}</strong> keys · umbral bajo {{ product.umbralStockBajo }}</dd></div><div><dt>Categorías</dt><dd>{{ categoryNames }}</dd></div><div><dt>Géneros</dt><dd>{{ genreNames }}</dd></div></dl>
      </div></section>
      <aside class="panel"><div class="panel-head"><h2>Disponibilidad</h2></div><div class="panel-body"><div class="stock-number">{{ product.keysDisponibles }}</div><p>keys disponibles</p><a class="button button-secondary" routerLink="/inventario">Ajustar inventario</a><p class="help-text">El stock se calcula contando keys disponibles.</p></div></aside>
    </div>
  }
`, styles: [`.detail-grid{display:grid;grid-template-columns:minmax(0,1fr) 270px;gap:16px;align-items:start}.image-gallery{display:flex;flex-wrap:wrap;gap:9px;margin-bottom:20px}.image-gallery img{width:130px;height:150px;object-fit:cover;border-radius:7px;background:#eff0f5}.image-placeholder{display:grid;width:130px;height:150px;place-items:center;border:1px dashed var(--line-strong);border-radius:7px;color:var(--muted);font-size:.8rem}.details{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:17px;margin:0}.details div{min-width:0}.details dt{margin-bottom:5px;color:var(--muted);font-size:.8rem}.details dd{margin:0;color:var(--ink);line-height:1.5}.stock-number{font-size:2.2rem;font-weight:720;font-variant-numeric:tabular-nums}.panel-body>p{margin:2px 0 18px;color:var(--muted)}.panel-body .help-text{margin:16px 0 0;line-height:1.45}.panel-body .button{width:100%}@media(max-width:800px){.detail-grid{grid-template-columns:1fr}}@media(max-width:520px){.details{grid-template-columns:1fr}}`] })
export class ProductDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute); private readonly service = inject(ProductsApi); private readonly cdr = inject(ChangeDetectorRef);
  protected state: 'loading' | 'ready' | 'error' | 'not-found' = 'loading'; protected product: Product | null = null; protected categories: TaxonomyItem[] = []; protected genres: TaxonomyItem[] = []; protected error = '';
  protected get categoryNames(): string { return this.product?.categoriaIds.map((id) => this.categories.find((item) => item.id === id)?.nombre ?? id).join(', ') || 'Sin categoría'; }
  protected get genreNames(): string { return this.product?.generoIds.map((id) => this.genres.find((item) => item.id === id)?.nombre ?? id).join(', ') || 'Sin género'; }
  ngOnInit(): void { void this.load(); }
  protected async load(): Promise<void> { this.state = 'loading'; try { const id = this.route.snapshot.paramMap.get('id')!; [this.product, this.categories, this.genres] = await Promise.all([this.service.detail(id), this.service.categories(), this.service.genres()]); this.state = 'ready'; } catch (error) { if (error instanceof ServiceError && error.status === 404) this.state = 'not-found'; else { this.error = error instanceof Error ? error.message : 'No se pudo cargar el producto.'; this.state = 'error'; } } finally { this.cdr.markForCheck(); } }
  protected money(value: number): string { return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(value / 100); }
}
