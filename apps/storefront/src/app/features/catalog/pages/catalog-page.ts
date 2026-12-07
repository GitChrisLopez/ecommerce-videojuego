import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import { mensajeAmigable } from '../../../core/api/api-client.service';
import type { Categoria, FiltrosCatalogo, Genero, Producto } from '../../../core/api/api-models';
import { ProductCard } from '../components/product-card';
import { CatalogService } from '../catalog.service';

@Component({
  selector: 'store-catalog-page',
  imports: [ReactiveFormsModule, ProductCard],
  template: `
    <section class="catalog-intro">
      <div>
        <h1>Catálogo de videojuegos</h1>
        <p>Busca por título o usa los filtros de categoría, género y precio.</p>
      </div>
    </section>

    <section class="catalog-section" aria-labelledby="catalog-title">
      <div class="section-heading">
        <h2 id="catalog-title">Juegos disponibles</h2>
        @if (state() === 'ready' || state() === 'empty') { <span class="result-count">{{ total() }} {{ total() === 1 ? 'juego' : 'juegos' }}</span> }
      </div>

      <form class="filter-panel" [formGroup]="form" (ngSubmit)="applyFilters()">
        <div class="search-field">
          <label class="visually-hidden" for="search">Buscar por nombre</label>
          <input id="search" formControlName="texto" placeholder="Buscar juegos por nombre" autocomplete="off" />
        </div>
        <div class="filter-row">
          <div class="field"><label for="category">Categoría</label><select id="category" formControlName="categoriaId"><option value="">Todas</option>@for (category of categories(); track category.id) { <option [value]="category.id">{{ category.nombre }}</option> }</select></div>
          <div class="field"><label for="genre">Género</label><select id="genre" formControlName="generoId"><option value="">Todos</option>@for (genre of genres(); track genre.id) { <option [value]="genre.id">{{ genre.nombre }}</option> }</select></div>
          <div class="field price-field"><label for="price-min">Precio desde</label><div class="price-input"><span>$</span><input id="price-min" type="number" min="0" step="0.01" formControlName="precioMinimo" placeholder="0" [attr.aria-invalid]="priceError('precioMinimo') ? 'true' : null" [attr.aria-describedby]="priceError('precioMinimo') ? 'min-price-error' : null" /></div>@if (priceError('precioMinimo'); as message) { <small id="min-price-error" class="price-error">{{ message }}</small> }</div>
          <div class="field price-field"><label for="price-max">Hasta</label><div class="price-input"><span>$</span><input id="price-max" type="number" min="0" step="0.01" formControlName="precioMaximo" placeholder="Sin límite" [attr.aria-invalid]="priceError('precioMaximo') ? 'true' : null" [attr.aria-describedby]="priceError('precioMaximo') ? 'max-price-error' : null" /></div>@if (priceError('precioMaximo'); as message) { <small id="max-price-error" class="price-error">{{ message }}</small> }</div>
          <div class="field sort-field"><label for="sort">Ordenar por</label><select id="sort" formControlName="ordenarPor"><option value="NOMBRE_ASC">Nombre</option><option value="PRECIO_ASC">Precio: menor a mayor</option><option value="PRECIO_DESC">Precio: mayor a menor</option></select></div>
          <button class="button button-primary apply-button" type="submit">Aplicar filtros</button>
          <button class="clear-button" type="button" (click)="clearFilters()">Limpiar</button>
        </div>
        @if (taxonomyError()) { <p class="filter-error" role="status">{{ taxonomyError() }}</p> }
      </form>

      @if (state() === 'loading') {
        <div class="product-grid" aria-label="Cargando catálogo" aria-busy="true">
          @for (item of skeletons; track item) { <div class="skeleton-card"><div class="skeleton-cover"></div><div class="skeleton-line"></div><div class="skeleton-line short"></div></div> }
        </div>
      } @else if (state() === 'error') {
        <section class="state-card" role="alert"><h3>No se pudo cargar el catálogo</h3><p>{{ errorMessage() }}</p><button class="button button-primary" type="button" (click)="loadProducts()">Volver a cargar</button></section>
      } @else if (state() === 'empty') {
        <section class="state-card"><h3>{{ hasFilters() ? 'No hay juegos con esos filtros' : 'No hay juegos disponibles' }}</h3><p>{{ hasFilters() ? 'Prueba con otros filtros o limpia la búsqueda.' : 'No hay productos publicados por ahora.' }}</p>@if (hasFilters()) { <button class="button button-secondary" type="button" (click)="clearFilters()">Limpiar filtros</button> }</section>
      } @else {
        <div class="product-grid">
          @for (product of products(); track product.id) { <store-product-card [product]="product" /> }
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
    .catalog-intro { margin: 2rem 0 1.65rem; }
    .catalog-intro h1 { margin: 0 0 .4rem; font-size: 2.25rem; letter-spacing: -.03em; line-height: 1.15; }
    .catalog-intro p { max-width: 42rem; margin: 0; color: var(--muted); line-height: 1.6; }
    .catalog-section { margin-bottom: 4rem; }
    .section-heading { display: flex; align-items: flex-end; justify-content: space-between; gap: 1rem; margin-bottom: 1rem; }
    .section-heading h2 { margin: 0; font-size: 1.2rem; letter-spacing: -.02em; }
    .result-count { color: var(--muted); font-size: .85rem; }
    .filter-panel { margin-bottom: 1.4rem; padding: 1rem; border: 1px solid var(--line); border-radius: var(--radius-lg); background: #fff; }
    .search-field { min-height: 3rem; display: flex; align-items: center; padding: 0 .85rem; border: 1px solid var(--line); border-radius: .65rem; background: var(--surface-soft); }
    .search-field:focus-within { border-color: var(--accent); outline: 2px solid var(--accent-soft); outline-offset: 1px; }
    .search-field input { width: 100%; border: 0; outline: 0; background: transparent; color: var(--ink); }
    .search-field input:focus-visible { outline: none; }
    .filter-row { display: flex; align-items: flex-end; gap: .75rem; margin-top: .85rem; flex-wrap: wrap; }
    .field { display: grid; min-width: 9rem; gap: .35rem; }
    .field label { color: var(--muted); font-size: .73rem; font-weight: 700; }
    select, .price-input { width: 100%; min-height: 2.65rem; border: 1px solid var(--line-strong); border-radius: .6rem; background: #fff; color: var(--ink); }
    select { padding: .55rem .7rem; }
    .price-field { min-width: 7.5rem; max-width: 9rem; }
    .price-input { display: flex; align-items: center; padding-inline: .65rem; gap: .25rem; }
    .price-input span { color: var(--muted); }
    .price-input input { width: 100%; min-width: 0; border: 0; outline: 0; }
    .sort-field { min-width: 11rem; flex: 1 1 11rem; }
    .apply-button { min-height: 2.65rem; padding-inline: .85rem; white-space: nowrap; }
    .clear-button { min-height: 2.65rem; border: 0; background: transparent; color: var(--muted); font-size: .82rem; font-weight: 700; cursor: pointer; }
    .clear-button:hover { color: var(--accent); }
    .filter-error { margin: .75rem 0 0; color: var(--danger); font-size: .82rem; }
    .price-error { color: var(--danger); font-size: .72rem; line-height: 1.35; }
    .product-grid { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1.2rem; }
    .state-card { min-height: 13rem; margin-top: 1rem; padding: 2rem 1rem; display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center; }
    .state-card h3 { margin: 0 0 .4rem; font-size: 1.15rem; }
    .state-card p { max-width: 28rem; margin: 0 0 1rem; color: var(--muted); line-height: 1.55; }
    .pagination { display: flex; align-items: center; justify-content: center; gap: 1rem; margin-top: 1.6rem; }
    .pagination span { color: var(--muted); font-size: .85rem; }
    .skeleton-card { overflow: hidden; padding-bottom: 1rem; border: 1px solid var(--line); border-radius: var(--radius-lg); background: #fff; }
    .skeleton-cover, .skeleton-line { background: #eceef2; }
    .skeleton-cover { aspect-ratio: 16/9; }
    .skeleton-line { height: .85rem; margin: 1rem 1rem 0; border-radius: 99px; }
    .skeleton-line.short { width: 55%; margin-top: .6rem; }
    @media (max-width: 900px) { .product-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
    @media (max-width: 560px) {
      .catalog-intro { margin: 1.5rem 0 1.25rem; }
      .catalog-intro h1 { font-size: 1.85rem; }
      .filter-row { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); }
      .filter-row > *, .field { min-width: 0; }
      .price-field { min-width: 0; max-width: none; }
      .sort-field { min-width: 0; grid-column: 1 / -1; }
      .search-field, .apply-button, .clear-button { grid-column: 1 / -1; }
      .product-grid { grid-template-columns: 1fr; gap: .9rem; }
      .pagination { gap: .5rem; }
      .pagination .button { padding-inline: .65rem; font-size: .78rem; }
    }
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
  protected readonly skeletons = [1, 2, 3, 4, 5, 6];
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
    const min = this.toCents(this.form.controls.precioMinimo.value);
    const max = this.toCents(this.form.controls.precioMaximo.value);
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
    return Boolean(value.texto || value.categoriaId || value.generoId || value.precioMinimo || value.precioMaximo);
  }

  protected priceError(field: 'precioMinimo' | 'precioMaximo'): string {
    const value = this.form.controls[field].value.trim();
    if (!this.form.controls[field].touched || !value) return '';
    if (!/^\d+(?:\.\d{1,2})?$/.test(value) || !Number.isFinite(Number(value))) return 'Escribe un precio válido con hasta dos decimales.';
    const amount = Number(value);
    if (amount < 0) return 'El precio no puede ser negativo.';
    if (field === 'precioMaximo') {
      const min = this.form.controls.precioMinimo.value.trim();
      if (min && Number.isFinite(Number(min)) && amount < Number(min)) return 'El precio máximo debe ser igual o mayor al mínimo.';
    }
    return '';
  }

  private loadTaxonomy(): void {
    forkJoin({ categories: this.catalogService.categories(), genres: this.catalogService.genres() }).subscribe({
      next: ({ categories, genres }) => { this.categories.set(categories); this.genres.set(genres); },
      error: () => this.taxonomyError.set('Los filtros de categoría y género no están disponibles por ahora.'),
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
