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
        <span class="availability"><span aria-hidden="true">●</span> {{ product.keysDisponibles }} disponibles</span>
      </a>
      <div class="card-body">
        <p class="eyebrow">{{ product.clasificacionEdad.sistema }} {{ product.clasificacionEdad.valor }}</p>
        <h2><a [routerLink]="['/juegos', product.id]">{{ product.nombre }}</a></h2>
        <p class="description">{{ product.descripcion }}</p>
        <div class="card-bottom">
          <strong>{{ price(product.precioCentavos) }}</strong>
          <a class="view-link" [routerLink]="['/juegos', product.id]">Ver juego <span aria-hidden="true">→</span></a>
        </div>
      </div>
    </article>
  `,
  styles: [`
    :host { display: block; min-width: 0; }
    .product-card { height: 100%; overflow: hidden; border: 1px solid var(--line); border-radius: var(--radius-lg); background: var(--surface); box-shadow: 0 8px 25px rgb(24 30 52 / 4%); transition: transform .2s ease, box-shadow .2s ease; }
    .product-card:hover { transform: translateY(-3px); box-shadow: var(--shadow-soft); }
    .cover-link { position: relative; display: block; overflow: hidden; background: #e8e9f2; }
    .cover { display: block; width: 100%; aspect-ratio: 16 / 9; object-fit: cover; transition: transform .3s ease; }
    .product-card:hover .cover { transform: scale(1.025); }
    .availability { position: absolute; right: .7rem; bottom: .7rem; padding: .38rem .6rem; border: 1px solid rgb(255 255 255 / 50%); border-radius: 99px; background: rgb(255 255 255 / 92%); color: var(--success); font-size: .72rem; font-weight: 800; }
    .availability span { margin-right: .2rem; font-size: .6rem; }
    .card-body { padding: 1rem 1.05rem 1.1rem; }
    .eyebrow { font-size: .68rem; }
    h2 { margin: .4rem 0 .3rem; font-size: 1.15rem; letter-spacing: -.025em; }
    h2 a { color: var(--ink); text-decoration: none; }
    h2 a:hover { color: var(--accent); }
    .description { min-height: 2.7rem; margin: 0; color: var(--muted); font-size: .86rem; line-height: 1.55; display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden; }
    .card-bottom { margin-top: 1rem; padding-top: .8rem; border-top: 1px solid var(--line); display: flex; align-items: center; justify-content: space-between; gap: .75rem; }
    .card-bottom strong { font-size: 1.1rem; }
    .view-link { color: var(--accent); font-size: .82rem; font-weight: 800; text-decoration: none; white-space: nowrap; }
    .view-link span { font-size: 1rem; }
    @media (prefers-reduced-motion: reduce) { .product-card, .cover { transition: none; } }
  `],
})
export class ProductCard {
  @Input({ required: true }) product!: Producto;

  protected price(cents: number): string {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(cents / 100);
  }
}
