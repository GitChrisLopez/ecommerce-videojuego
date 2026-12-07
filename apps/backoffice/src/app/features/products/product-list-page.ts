import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ProductsApi } from './products-api';
import type { Product, TaxonomyItem } from '../../core/api/models';
import { ServiceError } from '../../core/api/api-client.service';

@Component({ standalone: true, imports: [RouterLink], template: `
  <section class="page-heading"><div><h1>Productos</h1><p>Administra el catálogo que ve el cliente, las imágenes y la disponibilidad de keys.</p></div><div class="page-actions"><a class="button button-primary" routerLink="/productos/nuevo">Nuevo producto</a></div></section>
  @if (state === 'loading') { <div class="load-state" aria-live="polite"><span class="spinner"></span><p>Cargando productos…</p></div> }
  @else if (state === 'error') { <div class="notice notice-error" role="alert"><strong>No se pudo cargar el catálogo.</strong> {{ error }} <button class="button button-quiet button-small" (click)="load()">Volver a cargar</button></div> }
  @else {
    <div class="toolbar">
      <label class="field"><span class="field-label">Buscar</span><input class="filter-control" type="search" placeholder="Nombre del juego" [value]="search" (input)="search = $any($event.target).value; page = 1"></label>
      <label class="field compact"><span class="field-label">Estado</span><select class="filter-control" [value]="status" (change)="status = $any($event.target).value; page = 1"><option value="todos">Todos</option><option value="activo">Activos</option><option value="inactivo">Inactivos</option><option value="bajo">Stock bajo</option></select></label>
      <label class="field compact"><span class="field-label">Categoría</span><select class="filter-control" [value]="category" (change)="category = $any($event.target).value; page = 1"><option value="">Todas</option>@for (item of categories; track item.id) { <option [value]="item.id">{{ item.nombre }}</option> }</select></label>
      <label class="field compact"><span class="field-label">Género</span><select class="filter-control" [value]="genre" (change)="genre = $any($event.target).value; page = 1"><option value="">Todos</option>@for (item of genres; track item.id) { <option [value]="item.id">{{ item.nombre }}</option> }</select></label>
    </div>
    @if (filtered.length) {
      <div class="table-wrap"><table><thead><tr><th>Producto</th><th>Precio</th><th>Stock</th><th>Catálogo</th><th>Acciones</th></tr></thead><tbody>
        @for (product of pageItems; track product.id) { <tr><td><div class="product-cell">@if (product.imagenes[0]; as image) { <img class="thumbnail" [src]="image" [alt]="'Portada de ' + product.nombre"> } @else { <span class="thumbnail placeholder"></span> }<span><span class="table-primary">{{ product.nombre }}</span><small class="table-subtle">{{ product.clasificacionEdad.sistema }} {{ product.clasificacionEdad.valor }}</small></span></div></td><td class="money">{{ money(product.precioCentavos) }}</td><td><span [class]="product.keysDisponibles <= product.umbralStockBajo ? 'status status-low' : 'status status-active'">{{ product.keysDisponibles }} keys</span></td><td><span [class]="product.activo ? 'status status-active' : 'status status-inactive'">{{ product.activo ? 'Activo' : 'Inactivo' }}</span></td><td><div class="table-actions"><a class="button button-secondary button-small" [routerLink]="['/productos', product.id]">Detalle</a><a class="button button-quiet button-small" [routerLink]="['/productos', product.id, 'editar']">Editar</a><button class="button button-quiet button-small" [disabled]="savingId === product.id" (click)="toggle(product)">{{ product.activo ? 'Desactivar' : 'Activar' }}</button></div></td></tr> }
      </tbody></table></div>
      <div class="page-footer"><span>{{ filtered.length }} producto{{ filtered.length === 1 ? '' : 's' }} · página {{ page }} de {{ pageCount }}</span><div class="pagination"><button [disabled]="page <= 1" (click)="page = page - 1">Anterior</button><button [disabled]="page >= pageCount" (click)="page = page + 1">Siguiente</button></div></div>
    } @else { <div class="empty-state"><h2>{{ products.length ? 'No hay resultados para estos filtros' : 'El catálogo está vacío' }}</h2><p>{{ products.length ? 'Prueba con otra búsqueda o limpia los filtros.' : 'Crea el primer producto para que aparezca en el portal del cliente.' }}</p>@if (!products.length) { <a class="button button-primary" routerLink="/productos/nuevo">Crear producto</a> }</div> }
  }
  @if (notice) { <p class="notice" [class.notice-error]="noticeIsError" role="status">{{ notice }}</p> }
`, styles: [`.placeholder{display:block}.page-footer{margin-top:4px}.page-footer button{font-size:.8rem}`] })
export class ProductListPage implements OnInit {
  private readonly service = inject(ProductsApi);
  private readonly cdr = inject(ChangeDetectorRef);
  protected state: 'loading' | 'ready' | 'error' = 'loading'; protected products: Product[] = []; protected categories: TaxonomyItem[] = []; protected genres: TaxonomyItem[] = [];
  protected error = ''; protected search = ''; protected status = 'todos'; protected category = ''; protected genre = ''; protected page = 1; protected savingId = ''; protected notice = ''; protected noticeIsError = false;
  protected readonly pageSize = 20;
  protected get filtered(): Product[] { const query = this.search.trim().toLocaleLowerCase(); return this.products.filter((p) => (!query || `${p.nombre} ${p.descripcion}`.toLocaleLowerCase().includes(query)) && (this.status === 'todos' || (this.status === 'activo' ? p.activo : this.status === 'inactivo' ? !p.activo : p.keysDisponibles <= p.umbralStockBajo)) && (!this.category || p.categoriaIds.includes(this.category)) && (!this.genre || p.generoIds.includes(this.genre))); }
  protected get pageCount(): number { return Math.max(1, Math.ceil(this.filtered.length / this.pageSize)); }
  protected get pageItems(): Product[] { return this.filtered.slice((this.page - 1) * this.pageSize, this.page * this.pageSize); }
  ngOnInit(): void { void this.load(); }
  protected async load(): Promise<void> { this.state = 'loading'; this.error = ''; try { [this.products, this.categories, this.genres] = await Promise.all([this.service.list(), this.service.categories(), this.service.genres()]); this.state = 'ready'; } catch (e) { this.error = e instanceof ServiceError ? e.message : 'Inténtalo de nuevo.'; this.state = 'error'; } finally { this.cdr.markForCheck(); } }
  protected async toggle(product: Product): Promise<void> { this.savingId = product.id; this.notice = ''; this.noticeIsError = false; try { await this.service.update(product.id, { activo: !product.activo }); await this.load(); this.notice = `${product.nombre} se ${product.activo ? 'desactivó' : 'activó'} en el storefront.`; } catch (e) { this.notice = e instanceof Error ? e.message : 'No se pudo actualizar el producto.'; this.noticeIsError = true; } finally { this.savingId = ''; this.cdr.markForCheck(); } }
  protected money(value: number): string { return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(value / 100); }
}
