import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { mensajeAmigable } from '../../../core/api/api-client.service';
import type { Categoria, FiltrosCatalogo, Genero, Producto } from '../../../core/api/api-models';
import { ProductCard } from '../components/product-card';
import { CatalogService } from '../catalog.service';

@Component({
  selector: 'mobile-catalog-page',
  imports: [ReactiveFormsModule, ProductCard],
  template: `
    <section class="catalog-page" aria-labelledby="catalog-title">
      <div class="heading-row">
        <div>
          <h1 id="catalog-title">Tienda</h1>
          <p>Busca un título y filtra por categoría, género o precio.</p>
        </div>
        @if (state() === 'ready' || state() === 'empty') {
          <span class="result-count">{{ total() }} {{ total() === 1 ? 'juego' : 'juegos' }}</span>
        }
      </div>

      <form class="filters" [formGroup]="form" (ngSubmit)="applyFilters()">
        <div class="search-row">
          <label class="search-box">
            <span class="visually-hidden">Buscar juegos</span>
            <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.8" cy="10.8" r="6.6" /><path d="m16 16 4.3 4.3" /></svg>
            <input type="search" formControlName="texto" placeholder="Nombre del juego" autocomplete="off" />
          </label>
          <button class="button button-primary search-button" type="submit">Buscar</button>
        </div>
        <details class="advanced-filters">
          <summary>Filtros y orden@if (activeFilterCount()) { <span>· {{ activeFilterCount() }} {{ activeFilterCount() === 1 ? 'filtro activo' : 'filtros activos' }}</span> }</summary>
          <div class="filter-content">
            <div class="filter-grid">
              <div class="field">
                <label for="category">Categoría</label>
                <select id="category" formControlName="categoriaId"><option value="">Todas</option>@for (category of categories(); track category.id) { <option [value]="category.id">{{ category.nombre }}</option> }</select>
              </div>
              <div class="field">
                <label for="genre">Género</label>
                <select id="genre" formControlName="generoId"><option value="">Todos</option>@for (genre of genres(); track genre.id) { <option [value]="genre.id">{{ genre.nombre }}</option> }</select>
              </div>
              <div class="field price-field">
                <label for="min-price">Precio desde</label>
                <div class="price-input"><span>$</span><input id="min-price" inputmode="decimal" formControlName="precioMinimo" placeholder="0.00" [attr.aria-invalid]="priceError('precioMinimo') ? 'true' : null" [attr.aria-describedby]="priceError('precioMinimo') ? 'min-price-error' : null" /></div>
                @if (priceError('precioMinimo'); as message) { <small id="min-price-error" class="field-error">{{ message }}</small> }
              </div>
              <div class="field price-field">
                <label for="max-price">Precio hasta</label>
                <div class="price-input"><span>$</span><input id="max-price" inputmode="decimal" formControlName="precioMaximo" placeholder="Sin límite" [attr.aria-invalid]="priceError('precioMaximo') ? 'true' : null" [attr.aria-describedby]="priceError('precioMaximo') ? 'max-price-error' : null" /></div>
                @if (priceError('precioMaximo'); as message) { <small id="max-price-error" class="field-error">{{ message }}</small> }
              </div>
              <div class="field sort-field">
                <label for="sort">Ordenar por</label>
                <select id="sort" formControlName="ordenarPor"><option value="NOMBRE_ASC">Nombre</option><option value="PRECIO_ASC">Menor precio</option><option value="PRECIO_DESC">Mayor precio</option></select>
              </div>
            </div>
            @if (taxonomyError()) { <p class="taxonomy-warning" role="status">{{ taxonomyError() }}</p> }
            <div class="filter-actions">
              <button class="button button-secondary" type="submit">Aplicar filtros</button>
              <button class="clear-button" type="button" (click)="clearFilters()">Quitar todo</button>
            </div>
          </div>
        </details>
      </form>

      @if (state() === 'loading') {
        <div class="product-list" aria-label="Cargando catálogo" aria-busy="true">
          @for (item of skeletons; track item) { <div class="skeleton-row"><span></span><div><i></i><i></i><i></i></div></div> }
        </div>
      } @else if (state() === 'error') {
        <section class="state" role="alert"><h2>No pudimos cargar la tienda</h2><p>{{ errorMessage() }}</p><button class="button button-primary" type="button" (click)="loadProducts()">Volver a intentar</button></section>
      } @else if (state() === 'empty') {
        <section class="state"><h2>{{ hasFilters() ? 'Sin resultados para esta búsqueda' : 'No hay juegos disponibles ahora' }}</h2><p>{{ hasFilters() ? 'Quita un filtro o amplía el rango de precio para ver más juegos.' : 'Cuando haya juegos activos con keys disponibles, aparecerán aquí.' }}</p>@if (hasFilters()) { <button class="button button-secondary" type="button" (click)="clearFilters()">Quitar filtros</button> }</section>
      } @else {
        <div class="product-list">
          @for (product of products(); track product.id) { <mobile-product-card [product]="product" [genre]="primaryGenre(product)" /> }
        </div>
        @if (pageCount() > 1) {
          <nav class="pagination" aria-label="Páginas del catálogo">
            <button class="button button-secondary" type="button" [disabled]="page() <= 1" (click)="changePage(page() - 1)">Anterior</button>
            <span>Página {{ page() }} de {{ pageCount() }}</span>
            <button class="button button-secondary" type="button" [disabled]="page() >= pageCount()" (click)="changePage(page() + 1)">Siguiente</button>
          </nav>
        }
      }
    </section>
  `,
  styles: [`
    .catalog-page { display: grid; gap: 1rem; }
    .heading-row { display: flex; align-items: end; justify-content: space-between; gap: .75rem; }
    h1 { margin: 0; font-size: clamp(1.8rem, 7vw, 2.4rem); letter-spacing: -.04em; }
    .heading-row p { max-width: 34rem; margin: .35rem 0 0; color: var(--muted); font-size: .9rem; line-height: 1.5; }
    .result-count { flex: 0 0 auto; padding-bottom: .18rem; color: var(--muted); font-size: .75rem; font-variant-numeric: tabular-nums; }
    .filters { padding: .85rem; border: 1px solid var(--line); border-radius: .95rem; background: var(--surface); }
    .search-row { display: flex; gap: .55rem; }
    .search-box { display: flex; min-height: 2.85rem; align-items: center; gap: .6rem; padding: 0 .8rem; border: 1px solid var(--line-strong); border-radius: .65rem; background: var(--surface-soft); }
    .search-row .search-box { flex: 1; min-width: 0; }
    .search-button { min-width: 5.4rem; }
    .search-box svg { width: 1.2rem; height: 1.2rem; flex: 0 0 auto; fill: none; stroke: var(--muted); stroke-linecap: round; stroke-width: 1.8; }
    .search-box input { width: 100%; min-width: 0; border: 0; outline: none; background: transparent; color: var(--ink); }
    .search-box:focus-within { border-color: var(--accent); box-shadow: 0 0 0 2px var(--accent-soft); }
    .search-box input:focus-visible { outline: none; }
    .filter-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .7rem; margin-top: .8rem; }
    .advanced-filters { margin-top: .65rem; }
    .advanced-filters summary { display: flex; min-height: 2.5rem; align-items: center; gap: .35rem; color: var(--muted-ink); font-size: .78rem; font-weight: 700; cursor: pointer; }
    .advanced-filters summary span { color: var(--accent); }
    .filter-content { padding-top: .1rem; }
    .field { display: grid; min-width: 0; align-content: start; gap: .32rem; }
    .field label { color: var(--muted-ink); font-size: .73rem; font-weight: 700; }
    select, .price-input { width: 100%; min-height: 2.55rem; border: 1px solid var(--line-strong); border-radius: .58rem; background: #fff; color: var(--ink); }
    select { padding: .5rem .55rem; }
    .price-input { display: flex; align-items: center; gap: .3rem; padding: 0 .58rem; }
    .price-input span { color: var(--muted); font-size: .8rem; }
    .price-input input { width: 100%; min-width: 0; border: 0; outline: 0; color: var(--ink); }
    .price-input:focus-within { border-color: var(--accent); box-shadow: 0 0 0 2px var(--accent-soft); }
    .field-error { color: var(--danger); font-size: .68rem; line-height: 1.35; }
    [aria-invalid="true"] { border-color: var(--danger); }
    .sort-field { grid-column: 1 / -1; }
    .filter-actions { display: flex; align-items: center; gap: .8rem; margin-top: .8rem; }
    .filter-actions .button { min-height: 2.55rem; }
    .clear-button { padding: .55rem .25rem; border: 0; background: transparent; color: var(--muted-ink); font-size: .78rem; font-weight: 700; cursor: pointer; }
    .clear-button:hover { color: var(--accent); text-decoration: underline; text-underline-offset: .2em; }
    .taxonomy-warning { margin: .65rem 0 0; color: #805600; font-size: .78rem; }
    .product-list { display: grid; gap: .65rem; }
    .state { display: grid; min-height: 15rem; justify-items: center; align-content: center; gap: .65rem; padding: 1.5rem; border: 1px dashed var(--line-strong); border-radius: .95rem; background: rgb(255 255 255 / 70%); text-align: center; }
    .state h2 { margin: 0; font-size: 1.15rem; letter-spacing: -.02em; }
    .state p { max-width: 28rem; margin: 0; color: var(--muted); font-size: .88rem; line-height: 1.55; }
    .pagination { display: flex; align-items: center; justify-content: center; gap: .75rem; margin-top: .35rem; }
    .pagination span { color: var(--muted); font-size: .75rem; font-variant-numeric: tabular-nums; }
    .pagination .button { min-height: 2.45rem; padding: .55rem .75rem; font-size: .78rem; }
    .skeleton-row { display: grid; grid-template-columns: 7rem minmax(0, 1fr); gap: .85rem; min-height: 7.8rem; padding: .65rem; border: 1px solid var(--line); border-radius: .9rem; background: #fff; }
    .skeleton-row > span, .skeleton-row i { display: block; border-radius: .5rem; background: #e9eaf0; animation: breathe 1.35s ease-in-out infinite alternate; }
    .skeleton-row > div { display: grid; align-content: space-around; gap: .5rem; }
    .skeleton-row i { height: .7rem; }
    .skeleton-row i:last-child { width: 45%; }
    @keyframes breathe { to { opacity: .5; } }
    @media (min-width: 760px) { .catalog-page { gap: 1.1rem; } .filter-grid { grid-template-columns: repeat(5, minmax(0, 1fr)); } .sort-field { grid-column: auto; } .filter-actions { justify-content: start; } .filter-actions .button { min-width: 9rem; } .product-list { grid-template-columns: repeat(2, minmax(0, 1fr)); align-items: stretch; gap: .8rem; } }
    @media (prefers-reduced-motion: reduce) { .skeleton-row > span, .skeleton-row i { animation: none; } }
  `],
})
export class CatalogPage implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly catalogService = inject(CatalogService);

  protected readonly state = signal<'loading' | 'ready' | 'empty' | 'error'>('loading');
  protected readonly products = signal<Producto[]>([]);
  protected readonly categories = signal<Categoria[]>([]);
  protected readonly genres = signal<Genero[]>([]);
  protected readonly total = signal(0);
  protected readonly page = signal(1);
  protected readonly pageCount = signal(1);
  protected readonly errorMessage = signal('');
  protected readonly taxonomyError = signal('');
  protected readonly skeletons = [1, 2, 3, 4];
  protected readonly form = this.formBuilder.nonNullable.group({
    texto: [''], categoriaId: [''], generoId: [''], precioMinimo: [''], precioMaximo: [''], ordenarPor: ['NOMBRE_ASC'],
  });

  ngOnInit(): void {
    this.loadTaxonomy();
    this.loadProducts();
  }

  protected applyFilters(): void {
    this.form.controls.precioMinimo.markAsTouched();
    this.form.controls.precioMaximo.markAsTouched();
    if (this.priceError('precioMinimo') || this.priceError('precioMaximo')) return;
    this.page.set(1);
    this.loadProducts();
  }

  protected clearFilters(): void {
    this.form.reset({ texto: '', categoriaId: '', generoId: '', precioMinimo: '', precioMaximo: '', ordenarPor: 'NOMBRE_ASC' });
    this.page.set(1);
    this.loadProducts();
  }

  protected changePage(page: number): void {
    if (page < 1 || page > this.pageCount()) return;
    this.page.set(page);
    this.loadProducts();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  protected hasFilters(): boolean {
    const value = this.form.getRawValue();
    return Boolean(value.texto || value.categoriaId || value.generoId || value.precioMinimo || value.precioMaximo || value.ordenarPor !== 'NOMBRE_ASC');
  }

  protected activeFilterCount(): number {
    const value = this.form.getRawValue();
    return [value.categoriaId, value.generoId, value.precioMinimo, value.precioMaximo, value.ordenarPor !== 'NOMBRE_ASC' ? value.ordenarPor : ''].filter(Boolean).length;
  }

  protected primaryGenre(product: Producto): string {
    const genreId = product.generoIds[0];
    return this.genres().find((genre) => genre.id === genreId)?.nombre ?? '';
  }

  protected priceError(field: 'precioMinimo' | 'precioMaximo'): string {
    const control = this.form.controls[field];
    const value = control.value.trim();
    if (!control.touched || !value) return '';
    if (!/^\d+(?:\.\d{1,2})?$/.test(value) || !Number.isFinite(Number(value))) return 'Usa un precio válido con hasta dos decimales.';
    if (Number(value) < 0) return 'El precio no puede ser negativo.';
    const minimum = this.form.controls.precioMinimo.value.trim();
    if (field === 'precioMaximo' && minimum && Number.isFinite(Number(minimum)) && Number(value) < Number(minimum)) {
      return 'El máximo debe ser igual o mayor al mínimo.';
    }
    return '';
  }

  private loadTaxonomy(): void {
    forkJoin({ categories: this.catalogService.categories(), genres: this.catalogService.genres() }).subscribe({
      next: ({ categories, genres }) => { this.categories.set(categories); this.genres.set(genres); },
      error: () => this.taxonomyError.set('Los filtros por categoría y género no están disponibles. Puedes buscar por nombre y precio.'),
    });
  }

  protected loadProducts(): void {
    this.state.set('loading');
    this.errorMessage.set('');
    const values = this.form.getRawValue();
    const filters: FiltrosCatalogo = {
      texto: values.texto.trim() || undefined,
      categoriaId: values.categoriaId || undefined,
      generoId: values.generoId || undefined,
      precioMinimoCentavos: this.toCents(values.precioMinimo),
      precioMaximoCentavos: this.toCents(values.precioMaximo),
      ordenarPor: values.ordenarPor as FiltrosCatalogo['ordenarPor'],
      pagina: this.page(),
      limite: 12,
    };
    this.catalogService.list(filters).subscribe({
      next: (catalog) => {
        this.products.set(catalog.elementos);
        this.total.set(catalog.total);
        this.page.set(catalog.pagina);
        this.pageCount.set(Math.max(1, Math.ceil(catalog.total / catalog.limite)));
        this.state.set(catalog.elementos.length ? 'ready' : 'empty');
      },
      error: (error: unknown) => {
        this.errorMessage.set(mensajeAmigable(error, 'No pudimos obtener los juegos.'));
        this.state.set('error');
      },
    });
  }

  private toCents(value: string): number | undefined {
    if (!value.trim()) return undefined;
    const amount = Number(value);
    return Number.isFinite(amount) ? Math.round(amount * 100) : undefined;
  }
}
