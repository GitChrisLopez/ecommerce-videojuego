import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { mensajeAmigable } from '../../../core/api/api-client.service';
import type { Carrito } from '../../../core/api/api-models';
import { CartService } from '../cart.service';

type CarritoLinea = Carrito['items'][number];

@Component({
  selector: 'store-cart-page',
  imports: [RouterLink],
  template: `
    <section class="cart-page" aria-labelledby="cart-title">
      <a class="back-link" routerLink="/">← Seguir explorando</a>
      <div class="heading"><div><p class="eyebrow">TU SELECCIÓN</p><h1 id="cart-title">Carrito de compras</h1><p>Revisa tus juegos y cantidades antes de completar el pago.</p></div></div>

      @if (state() === 'loading') {
        <div class="state-panel" role="status" aria-live="polite"><span class="loader"></span><p>Cargando tu carrito…</p></div>
      } @else if (state() === 'error') {
        <section class="state-panel" role="alert"><span class="state-icon">!</span><h2>No pudimos cargar tu carrito</h2><p>{{ errorMessage() }}</p><button class="button button-primary" type="button" (click)="loadCart()">Intentar de nuevo</button></section>
      } @else if (cart()?.items?.length === 0) {
        <section class="state-panel empty"><span class="state-icon">▱</span><h2>Tu carrito está vacío</h2><p>Explora el catálogo y agrega los juegos que quieres jugar.</p><a class="button button-primary" routerLink="/">Explorar juegos</a></section>
      } @else if (cart(); as currentCart) {
        <div class="cart-layout">
          <div class="item-list" aria-label="Juegos en tu carrito">
            @for (item of currentCart.items; track item.productoId) {
              <article class="cart-item">
                <div class="item-icon" aria-hidden="true">G</div>
                <div class="item-content">
                  <a class="item-name" [routerLink]="['/juegos', item.productoId]">{{ item.nombre }}</a>
                  <span class="unit-price">{{ price(item.precioCentavos) }} por key</span>
                  @if (item.keysDisponibles < item.cantidad) { <p class="stock-warning" role="status">Ahora hay {{ item.keysDisponibles }} keys disponibles. Ajusta la cantidad para continuar.</p> }
                  @if (itemError(item.productoId)) { <p [id]="'quantity-error-' + item.productoId" class="field-error" role="alert">{{ itemError(item.productoId) }}</p> }
                  <div class="item-actions">
                    <label [for]="'quantity-' + item.productoId">Cantidad</label>
                    <input [id]="'quantity-' + item.productoId" type="number" min="1" max="100" step="1" [value]="item.cantidad" [disabled]="busyProduct() === item.productoId" (change)="updateQuantity(item, $event)" [attr.aria-describedby]="itemError(item.productoId) ? 'quantity-error-' + item.productoId : null" />
                    <button class="remove-button" type="button" [disabled]="busyProduct() === item.productoId" (click)="remove(item.productoId)">Quitar</button>
                  </div>
                </div>
                <strong class="line-total">{{ price(item.subtotalCentavos) }}</strong>
              </article>
            }
          </div>

          <aside class="summary" aria-labelledby="summary-title">
            <p class="eyebrow">RESUMEN</p><h2 id="summary-title">Tu compra</h2>
            <div class="summary-row"><span>{{ currentCart.items.length }} {{ currentCart.items.length === 1 ? 'juego' : 'juegos' }}</span><strong>{{ price(currentCart.subtotalCentavos) }}</strong></div>
            <div class="summary-row total"><span>Subtotal</span><strong>{{ price(currentCart.subtotalCentavos) }}</strong></div>
            <p class="digital-note">Todos los productos son digitales. Las keys se asignan después de aprobar el pago simulado.</p>
            @if (errorMessage()) { <p class="form-alert" role="alert">{{ errorMessage() }}</p> }
            <a class="button button-primary checkout-button" routerLink="/checkout" [class.disabled-link]="!canCheckout()" [attr.aria-disabled]="canCheckout() ? null : 'true'" (click)="preventInvalidCheckout($event)">Continuar al pago</a>
          </aside>
        </div>
      }
    </section>
  `,
  styles: [`
    .cart-page { padding: 1.8rem 0 4rem; }
    .back-link { display: inline-block; margin-bottom: 1.3rem; color: var(--muted); font-size: .84rem; font-weight: 700; text-decoration: none; }
    .back-link:hover { color: var(--accent); }
    .heading { margin-bottom: 1.45rem; }
    .heading h1 { margin: .35rem 0 .3rem; font-size: clamp(2rem, 4vw, 2.8rem); letter-spacing: -.05em; }
    .heading p:not(.eyebrow) { margin: 0; color: var(--muted); line-height: 1.55; }
    .cart-layout { display: grid; grid-template-columns: minmax(0, 1.6fr) minmax(17rem, .8fr); align-items: start; gap: 1.25rem; }
    .item-list { display: grid; gap: .8rem; }
    .cart-item { display: grid; grid-template-columns: 3.5rem minmax(0, 1fr) auto; align-items: start; gap: 1rem; padding: 1.1rem; border: 1px solid var(--line); border-radius: var(--radius-lg); background: #fff; }
    .item-icon { display: grid; width: 3.5rem; aspect-ratio: 1; place-items: center; border-radius: .9rem; background: var(--accent-soft); color: var(--accent); font-weight: 900; }
    .item-content { min-width: 0; }
    .item-name { color: var(--ink); font-size: 1rem; font-weight: 800; text-decoration: none; }
    .item-name:hover { color: var(--accent); }
    .unit-price { display: block; margin-top: .2rem; color: var(--muted); font-size: .8rem; }
    .line-total { padding-top: .15rem; font-size: 1rem; white-space: nowrap; }
    .item-actions { display: flex; align-items: center; gap: .6rem; margin-top: .8rem; }
    .item-actions label { color: var(--muted); font-size: .78rem; font-weight: 700; }
    .item-actions input { width: 4.5rem; min-height: 2.25rem; padding: .35rem; border: 1px solid var(--line-strong); border-radius: .55rem; color: var(--ink); }
    .remove-button { border: 0; background: transparent; color: var(--danger); font-size: .8rem; font-weight: 700; cursor: pointer; }
    .remove-button:disabled { opacity: .55; cursor: wait; }
    .stock-warning, .field-error { margin: .6rem 0 0; font-size: .79rem; line-height: 1.45; }
    .stock-warning { color: #855a09; }
    .field-error { color: var(--danger); }
    .summary { position: sticky; top: 5.5rem; padding: 1.2rem; border: 1px solid var(--line); border-radius: var(--radius-lg); background: #fff; box-shadow: 0 8px 25px rgb(24 30 52 / 4%); }
    .summary h2 { margin: .25rem 0 1.15rem; font-size: 1.2rem; }
    .summary-row { display: flex; justify-content: space-between; gap: 1rem; color: var(--muted); font-size: .87rem; }
    .summary-row strong { color: var(--ink); }
    .summary-row.total { margin-top: .9rem; padding-top: .9rem; border-top: 1px solid var(--line); color: var(--ink); font-size: 1rem; font-weight: 800; }
    .digital-note { margin: 1rem 0; color: var(--muted); font-size: .78rem; line-height: 1.5; }
    .checkout-button { width: 100%; }
    .disabled-link { opacity: .5; pointer-events: auto; }
    .form-alert { padding: .7rem; border-radius: .6rem; background: #fff3f3; color: #842e2e; font-size: .82rem; }
    .state-panel { min-height: 20rem; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 2rem; border: 1px dashed var(--line-strong); border-radius: var(--radius-lg); background: rgb(255 255 255 / 65%); text-align: center; }
    .state-panel h2 { margin: .9rem 0 .35rem; }
    .state-panel p { max-width: 28rem; margin: 0 0 1rem; color: var(--muted); line-height: 1.55; }
    .state-icon { display: grid; width: 2.7rem; aspect-ratio: 1; place-items: center; border-radius: 50%; background: var(--accent-soft); color: var(--accent); font-size: 1.25rem; font-weight: 800; }
    .loader { width: 2rem; aspect-ratio: 1; border: 3px solid var(--line); border-top-color: var(--accent); border-radius: 50%; animation: spin .8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    @media (max-width: 700px) { .cart-layout { grid-template-columns: 1fr; } .summary { position: static; } }
    @media (max-width: 460px) { .cart-item { grid-template-columns: 2.8rem minmax(0, 1fr); gap: .75rem; padding: .9rem; } .item-icon { width: 2.8rem; } .line-total { grid-column: 2; } .item-actions { flex-wrap: wrap; } }
    @media (prefers-reduced-motion: reduce) { .loader { animation: none; } }
  `],
})
export class CartPage implements OnInit {
  private readonly service = inject(CartService);

  protected readonly state = signal<'loading' | 'ready' | 'empty' | 'error'>('loading');
  protected readonly cart = signal<Carrito | null>(null);
  protected readonly errorMessage = signal('');
  protected readonly busyProduct = signal('');
  protected readonly itemErrors = signal<Record<string, string>>({});

  ngOnInit(): void { this.loadCart(); }

  protected loadCart(): void {
    this.state.set('loading');
    this.errorMessage.set('');
    this.service.getCart().subscribe({
      next: (cart) => { this.cart.set(cart); this.state.set(cart.items.length ? 'ready' : 'empty'); },
      error: (error: unknown) => { this.errorMessage.set(mensajeAmigable(error, 'No pudimos cargar el carrito.')); this.state.set('error'); },
    });
  }

  protected updateQuantity(item: CarritoLinea, event: Event): void {
    const input = event.target as HTMLInputElement;
    const quantity = Number(input.value);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 100) {
      this.setItemError(item.productoId, 'La cantidad debe ser un número entero entre 1 y 100.');
      input.value = String(item.cantidad);
      return;
    }
    if (quantity > item.keysDisponibles) {
      this.setItemError(item.productoId, `Solo hay ${item.keysDisponibles} keys disponibles.`);
      input.value = String(item.cantidad);
      return;
    }
    this.setItemError(item.productoId, '');
    this.busyProduct.set(item.productoId);
    this.service.updateItem(item.productoId, { productoId: item.productoId, cantidad: quantity }).subscribe({
      next: (cart) => { this.cart.set(cart); this.state.set(cart.items.length ? 'ready' : 'empty'); this.busyProduct.set(''); },
      error: (error: unknown) => { this.setItemError(item.productoId, mensajeAmigable(error, 'No pudimos actualizar la cantidad.')); this.busyProduct.set(''); input.value = String(item.cantidad); },
    });
  }

  protected remove(productId: string): void {
    this.busyProduct.set(productId);
    this.errorMessage.set('');
    this.service.removeItem(productId).subscribe({
      next: (cart) => { this.cart.set(cart); this.state.set(cart.items.length ? 'ready' : 'empty'); this.busyProduct.set(''); },
      error: (error: unknown) => { this.errorMessage.set(mensajeAmigable(error, 'No pudimos quitar ese juego.')); this.busyProduct.set(''); },
    });
  }

  protected itemError(productId: string): string { return this.itemErrors()[productId] ?? ''; }

  protected canCheckout(): boolean {
    return Boolean(this.cart()?.items.length && this.cart()!.items.every((item) => item.cantidad <= item.keysDisponibles));
  }

  protected preventInvalidCheckout(event: Event): void {
    if (!this.canCheckout()) { event.preventDefault(); this.errorMessage.set('Ajusta las cantidades para que coincidan con las keys disponibles.'); }
  }

  protected price(cents: number): string {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(cents / 100);
  }

  private setItemError(productId: string, message: string): void {
    this.itemErrors.update((errors) => ({ ...errors, [productId]: message }));
  }
}
