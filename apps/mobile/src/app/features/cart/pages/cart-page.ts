import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { mensajeAmigable } from '../../../core/api/api-client.service';
import type { Carrito, ItemCarrito } from '../../../core/api/api-models';
import { CartService } from '../cart.service';

@Component({
  selector: 'mobile-cart-page',
  imports: [RouterLink],
  template: `
    <section class="cart-page" aria-labelledby="cart-title">
      <h1 id="cart-title">Carrito</h1>
      @if (errorMessage()) { <p class="form-alert" role="alert">{{ errorMessage() }}</p> }
      @if (state() === 'loading') {
        <div class="state" aria-live="polite" aria-busy="true"><span class="spinner" aria-hidden="true"></span><p>Cargando tu carrito…</p></div>
      } @else if (state() === 'error') {
        <section class="state" role="alert"><h2>No pudimos abrir el carrito</h2><p>{{ errorMessage() }}</p><button class="button button-secondary" type="button" (click)="load()">Volver a intentar</button></section>
      } @else if (state() === 'empty') {
        <section class="state"><h2>Tu carrito está vacío</h2><p>Explora la tienda y agrega los juegos que quieras comprar.</p><a class="button button-primary" routerLink="/tienda">Explorar juegos</a></section>
      } @else if (cart(); as current) {
        <div class="cart-content">
          <div class="items-list">
            @for (item of current.items; track item.productoId) {
              <article class="cart-item">
                <div class="item-copy"><h2>{{ item.nombre }}</h2><p>{{ price(item.precioCentavos) }} cada uno</p></div>
                <div class="item-actions">
                  <label [for]="'quantity-' + item.productoId">Cantidad</label>
                  <input [id]="'quantity-' + item.productoId" type="number" min="1" max="10" [value]="item.cantidad" [disabled]="busyProductId() === item.productoId" (change)="updateQuantity(item.productoId, $event)" />
                  <strong>{{ price(item.subtotalCentavos) }}</strong>
                  <button class="remove-button" type="button" [disabled]="busyProductId() === item.productoId" [attr.aria-label]="'Quitar ' + item.nombre + ' del carrito'" (click)="remove(item.productoId)">Quitar</button>
                </div>
                <small class="stock-note">{{ item.keysDisponibles }} keys disponibles al momento de consultar.</small>
              </article>
            }
          </div>
          <aside class="summary">
            <h2>Resumen</h2>
            <div><span>Subtotal</span><strong>{{ price(current.subtotalCentavos) }}</strong></div>
            <p>El inventario se valida otra vez al confirmar la compra.</p>
            <a class="button button-primary" routerLink="/checkout">Continuar al pago</a>
          </aside>
        </div>
      }
    </section>
  `,
  styles: [`
    .cart-page { display: grid; align-content: start; gap: 1rem; }
    h1 { margin: 0; font-size: clamp(1.8rem, 7vw, 2.35rem); letter-spacing: -.04em; }
    .cart-content { display: grid; gap: 1rem; align-items: start; }
    .items-list { display: grid; gap: .65rem; }
    .cart-item { display: grid; grid-template-columns: minmax(0, 1fr) auto; gap: .6rem; padding: .85rem; border: 1px solid var(--line); border-radius: .85rem; background: var(--surface); }
    .item-copy { min-width: 0; }
    .item-copy h2 { margin: 0; font-size: .95rem; line-height: 1.35; }
    .item-copy p { margin: .25rem 0 0; color: var(--muted); font-size: .75rem; }
    .item-actions { display: grid; grid-template-columns: auto auto; align-items: center; gap: .35rem .5rem; }
    .item-actions label { color: var(--muted); font-size: .68rem; }
    .item-actions input { width: 3.8rem; min-height: 2rem; padding: .25rem .4rem; border: 1px solid var(--line-strong); border-radius: .45rem; color: var(--ink); text-align: center; }
    .item-actions strong { font-size: .85rem; font-variant-numeric: tabular-nums; text-align: right; }
    .remove-button { justify-self: end; padding: .2rem 0; border: 0; background: transparent; color: var(--danger); font-size: .7rem; font-weight: 700; cursor: pointer; }
    .remove-button:hover { text-decoration: underline; text-underline-offset: .18em; }
    .stock-note { grid-column: 1 / -1; color: var(--muted); font-size: .68rem; }
    .summary { display: grid; gap: .85rem; padding: 1rem; border: 1px solid var(--line); border-radius: .85rem; background: var(--surface); }
    .summary h2 { margin: 0; font-size: 1rem; }
    .summary > div { display: flex; justify-content: space-between; gap: 1rem; padding-top: .7rem; border-top: 1px solid var(--line); font-size: .84rem; }
    .summary strong { font-variant-numeric: tabular-nums; }
    .summary p { margin: 0; color: var(--muted); font-size: .76rem; line-height: 1.5; }
    .summary .button { width: 100%; }
    .state { display: grid; min-height: 14rem; justify-items: center; align-content: center; gap: .65rem; padding: 1.4rem; border: 1px dashed var(--line-strong); border-radius: .95rem; background: #fff; text-align: center; }
    .state h2 { margin: 0; font-size: 1.12rem; }
    .state p { max-width: 27rem; margin: 0; color: var(--muted); font-size: .85rem; line-height: 1.5; }
    .spinner { width: 1.45rem; height: 1.45rem; border: 2px solid var(--accent-soft); border-top-color: var(--accent); border-radius: 50%; animation: spin .9s linear infinite; }
    .form-alert { margin: 0; padding: .65rem .75rem; border: 1px solid #efc8c8; border-radius: .6rem; background: #fff3f3; color: #842e2e; font-size: .78rem; line-height: 1.45; }
    @keyframes spin { to { transform: rotate(1turn); } }
    @media (min-width: 780px) { .cart-content { grid-template-columns: minmax(0, 1fr) 18rem; } .summary { position: sticky; top: 5.3rem; } }
    @media (prefers-reduced-motion: reduce) { .spinner { animation: none; } }
  `],
})
export class CartPage implements OnInit {
  private readonly cartService = inject(CartService);
  protected readonly state = signal<'loading' | 'ready' | 'empty' | 'error'>('loading');
  protected readonly cart = signal<Carrito | null>(null);
  protected readonly errorMessage = signal('');
  protected readonly busyProductId = signal('');

  ngOnInit(): void { this.load(); }

  protected load(): void {
    this.state.set('loading');
    this.errorMessage.set('');
    this.cartService.getCart().subscribe({
      next: (cart) => this.setCart(cart),
      error: (error: unknown) => { this.errorMessage.set(mensajeAmigable(error)); this.state.set('error'); },
    });
  }

  protected updateQuantity(productId: string, event: Event): void {
    const input = event.target as HTMLInputElement;
    const current = this.cart()?.items.find((item) => item.productoId === productId);
    const quantity = Number(input.value);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 10 || !current) {
      this.errorMessage.set('La cantidad debe ser un número entero entre 1 y 10.');
      input.value = String(current?.cantidad ?? 1);
      return;
    }
    if (quantity === current.cantidad) return;
    this.errorMessage.set('');
    this.busyProductId.set(productId);
    const request: ItemCarrito = { productoId: productId, cantidad: quantity };
    this.cartService.updateItem(productId, request).subscribe({
      next: (cart) => { this.busyProductId.set(''); this.setCart(cart); },
      error: (error: unknown) => { this.busyProductId.set(''); this.errorMessage.set(mensajeAmigable(error)); input.value = String(current.cantidad); },
    });
  }

  protected remove(productId: string): void {
    this.errorMessage.set('');
    this.busyProductId.set(productId);
    this.cartService.removeItem(productId).subscribe({
      next: (cart) => { this.busyProductId.set(''); this.setCart(cart); },
      error: (error: unknown) => { this.busyProductId.set(''); this.errorMessage.set(mensajeAmigable(error)); },
    });
  }

  protected price(cents: number): string { return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(cents / 100); }

  private setCart(cart: Carrito): void {
    this.cart.set(cart);
    this.state.set(cart.items.length ? 'ready' : 'empty');
  }
}
