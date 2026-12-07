import { Component, Input } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Producto } from '../../../core/api/api-models';
import { GameCover } from '../../../shared/components/game-cover';

@Component({
  selector: 'mobile-product-card',
  imports: [RouterLink, GameCover],
  template: `
    <article class="product-row">
      <a class="cover-wrap" [routerLink]="['/juegos', product.id]" [attr.aria-label]="'Ver ' + product.nombre">
        <mobile-game-cover [title]="product.nombre" [source]="product.imagenes[0] ?? ''" [genre]="genre" />
      </a>
      <div class="details">
        <div class="title-line">
          <h2><a [routerLink]="['/juegos', product.id]">{{ product.nombre }}</a></h2>
          <span class="age-rating" [attr.aria-label]="'Clasificación ' + product.clasificacionEdad.sistema + ' ' + product.clasificacionEdad.valor">{{ product.clasificacionEdad.valor }}</span>
        </div>
        <p class="description">{{ product.descripcion }}</p>
        <div class="metadata">
          <span class="stock" [class.low-stock]="product.keysDisponibles < 4">
            {{ product.keysDisponibles === 1 ? '1 key disponible' : product.keysDisponibles + ' keys disponibles' }}
          </span>
          <strong>{{ price(product.precioCentavos) }}</strong>
        </div>
      </div>
    </article>
  `,
  styles: [`
    :host { display: block; min-width: 0; }
    .product-row { display: grid; grid-template-columns: 7rem minmax(0, 1fr); gap: .85rem; min-height: 7rem; padding: .65rem; border: 1px solid var(--line); border-radius: .9rem; background: var(--surface); }
    .cover-wrap { display: block; overflow: hidden; align-self: stretch; border-radius: .58rem; background: #e7e8ef; }
    .cover-wrap mobile-game-cover { min-height: 6.7rem; }
    .details { display: flex; min-width: 0; flex-direction: column; justify-content: space-between; gap: .45rem; padding: .2rem .15rem .15rem 0; }
    .title-line { display: flex; align-items: start; justify-content: space-between; gap: .5rem; }
    h2 { min-width: 0; margin: 0; font-size: .95rem; line-height: 1.3; }
    h2 a { color: var(--ink); text-decoration: none; }
    h2 a:hover { color: var(--accent); text-decoration: underline; text-underline-offset: .18em; }
    .age-rating { flex: 0 0 auto; padding: .16rem .38rem; border: 1px solid var(--line-strong); border-radius: .35rem; color: var(--muted-ink); font-size: .65rem; font-weight: 750; }
    .description { display: -webkit-box; overflow: hidden; margin: 0; color: var(--muted); font-size: .75rem; line-height: 1.45; -webkit-box-orient: vertical; -webkit-line-clamp: 2; }
    .metadata { display: flex; align-items: center; justify-content: space-between; gap: .5rem; }
    .stock { color: var(--success); font-size: .68rem; font-weight: 700; }
    .stock.low-stock { color: #8a5700; }
    .metadata strong { flex: 0 0 auto; color: var(--ink); font-size: .9rem; font-variant-numeric: tabular-nums; }
    @media (min-width: 760px) { .product-row { grid-template-columns: 8.2rem minmax(0, 1fr); gap: 1rem; min-height: 8.5rem; padding: .75rem; } .cover-wrap mobile-game-cover { min-height: 8rem; } h2 { font-size: 1.02rem; } .description { font-size: .8rem; } }
    @media (max-width: 360px) { .product-row { grid-template-columns: 5.7rem minmax(0, 1fr); gap: .65rem; } .cover-wrap mobile-game-cover { min-height: 6rem; } .description { -webkit-line-clamp: 1; } }
  `],
})
export class ProductCard {
  @Input({ required: true }) product!: Producto;
  @Input() genre = '';

  protected price(cents: number): string {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(cents / 100);
  }
}
