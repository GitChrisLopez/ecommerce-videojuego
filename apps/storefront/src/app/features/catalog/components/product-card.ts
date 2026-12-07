import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Producto } from '../../../core/api/api-models';

@Component({
  selector: 'store-product-card',
  imports: [RouterLink],
  template: `
    <article class="product-card">
      <a class="cover-link" [routerLink]="['/juegos', product.id]" [attr.aria-label]="'Ver ' + product.nombre">
        <img class="cover" [src]="product.imagenes[0]" [alt]="'Portada de ' + product.nombre" loading="lazy" />
        <span class="availability">{{ product.keysDisponibles }} disponibles</span>
      </a>
      <div class="card-body">
        <p class="age-rating">Clasificación {{ product.clasificacionEdad.sistema }} {{ product.clasificacionEdad.valor }}</p>
        <h2><a [routerLink]="['/juegos', product.id]">{{ product.nombre }}</a></h2>
        <p class="description">{{ product.descripcion }}</p>
        <div class="card-bottom">
          <strong>{{ price(product.precioCentavos) }}</strong>
          <a class="view-link" [routerLink]="['/juegos', product.id]">Ver juego</a>
        </div>
      </div>
    </article>
  `,
  styles: [`
    :host { display: block; min-width: 0; }
    .product-card { height: 100%; overflow: hidden; border: 1px solid var(--line); border-radius: var(--radius-lg); background: var(--surface); }
    .cover-link { position: relative; display: block; overflow: hidden; background: #e8e9f2; }
    .cover { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: cover; }
    .availability { position: absolute; right: .65rem; bottom: .65rem; padding: .32rem .5rem; border-radius: .35rem; background: #fff; color: var(--success); font-size: .72rem; font-weight: 700; }
    .card-body { padding: 1rem 1.05rem 1.1rem; }
    .age-rating { margin: 0 0 .4rem; color: var(--muted); font-size: .74rem; }
    h2 { margin: 0 0 .35rem; font-size: 1.1rem; letter-spacing: -.02em; }
    h2 a { color: var(--ink); text-decoration: none; }
    h2 a:hover { color: var(--accent); }
    .description { min-height: 2.7rem; margin: 0; color: var(--muted); font-size: .86rem; line-height: 1.55; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; }
    .card-bottom { margin-top: .9rem; padding-top: .75rem; border-top: 1px solid var(--line); display: flex; align-items: center; justify-content: space-between; gap: .75rem; }
    .card-bottom strong { font-size: 1.1rem; }
    .view-link { color: var(--accent); font-size: .82rem; font-weight: 800; text-decoration: none; white-space: nowrap; }
  `],
})
export class ProductCard {
  @Input({ required: true }) product!: Producto;

  protected price(cents: number): string {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(cents / 100);
  }
}
