import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { mensajeAmigable } from '../../../core/api/api-client.service';
import type { Carrito, Checkout, MetodoPago } from '../../../core/api/api-models';
import { CartService } from '../../cart/cart.service';
import { CheckoutService } from '../checkout.service';

@Component({
  selector: 'store-checkout-page',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="checkout-page" aria-labelledby="checkout-title">
      <a class="back-link" routerLink="/carrito">← Volver al carrito</a>
      @if (state() === 'loading') {
        <div class="state-panel" role="status" aria-live="polite"><span class="loader"></span><p>Preparando tu compra…</p></div>
      } @else if (state() === 'error') {
        <section class="state-panel" role="alert"><span class="state-icon">!</span><h1>No pudimos preparar el pago</h1><p>{{ errorMessage() }}</p><button class="button button-primary" type="button" (click)="loadCheckout()">Intentar de nuevo</button></section>
      } @else if (result(); as receipt) {
        <section class="receipt" aria-live="polite">
          <span class="success-icon" aria-hidden="true">✓</span><p class="eyebrow">PAGO APROBADO</p><h1 id="checkout-title">Tu compra está lista</h1>
          <p class="receipt-intro">La orden <strong>{{ receipt.orden.numero }}</strong> quedó completada. Tus keys digitales están listas para consultar.</p>
          <div class="receipt-lines">
            @for (key of receipt.keysAsignadas; track key.id) {
              <div class="key-line"><div><strong>{{ productName(receipt, key.productoId) }}</strong><small>Key digital</small></div><code>{{ key.clave }}</code></div>
            }
          </div>
          <div class="receipt-summary"><span>Total pagado</span><strong>{{ price(receipt.orden.totalCentavos) }}</strong><span>Número de orden</span><strong>{{ receipt.orden.numero }}</strong></div>
          <div class="receipt-actions"><a class="button button-primary" [routerLink]="['/cuenta/pedidos', receipt.orden.id]">Ver detalle del pedido</a><a class="button button-secondary" routerLink="/">Seguir explorando</a></div>
        </section>
      } @else if (cart()?.items?.length === 0) {
        <section class="state-panel empty"><span class="state-icon">▱</span><h1 id="checkout-title">No hay productos para pagar</h1><p>Agrega algún juego al carrito antes de finalizar tu compra.</p><a class="button button-primary" routerLink="/">Explorar juegos</a></section>
      } @else if (cart(); as currentCart) {
        <header class="page-heading"><p class="eyebrow">ÚLTIMO PASO</p><h1 id="checkout-title">Confirma tu compra</h1><p>El pago es de prueba. No se solicitan datos de tarjeta.</p></header>
        <div class="checkout-layout">
          <form class="payment-card" [formGroup]="form" (ngSubmit)="submit()" novalidate>
            <div class="card-heading"><span class="step">1</span><div><h2>Método de pago</h2><p>Elige un método simulado para procesar la orden.</p></div></div>
            @if (methods().length) {
              <div class="method-list">
                @for (method of methods(); track method.id) {
                  @if (method.activo) {
                    <label class="method-option" [class.selected]="form.controls.metodoPagoId.value === method.id">
                      <input type="radio" formControlName="metodoPagoId" [value]="method.id" />
                      <span class="method-icon" aria-hidden="true">▤</span><span><strong>{{ method.nombre }}</strong><small>Simulación · sin tarjeta</small></span>
                    </label>
                  }
                }
              </div>
              @if (fieldError()) { <p class="field-error" role="alert">{{ fieldError() }}</p> }
              <button class="text-button" type="button" (click)="createMethod()" [disabled]="creatingMethod()">{{ creatingMethod() ? 'Creando…' : 'Crear otro método simulado' }}</button>
            } @else {
              <div class="no-method"><span class="method-icon" aria-hidden="true">▤</span><div><strong>Necesitas un método para continuar</strong><p>Crearemos uno de prueba en tu cuenta. No hacen falta datos de tarjeta.</p></div><button class="button button-secondary" type="button" (click)="createMethod()" [disabled]="creatingMethod()">{{ creatingMethod() ? 'Creando…' : 'Crear método simulado' }}</button></div>
            }
            <div class="digital-info"><span aria-hidden="true">✓</span><p>Al aprobarse el pago, se asignarán las keys disponibles y verás el número de orden.</p></div>
            @if (errorMessage()) { <div class="form-alert" role="alert">{{ errorMessage() }}</div> }
            <button class="button button-primary pay-button" type="submit" [disabled]="paying() || !hasActiveMethod()">{{ paying() ? 'Procesando pago…' : 'Pagar ' + price(currentCart.subtotalCentavos) }}</button>
          </form>

          <aside class="summary-card" aria-labelledby="summary-title"><p class="eyebrow">RESUMEN</p><h2 id="summary-title">Tu orden</h2>
            <div class="summary-items">@for (item of currentCart.items; track item.productoId) { <div class="summary-line"><span><strong>{{ item.nombre }}</strong><small>{{ item.cantidad }} × {{ price(item.precioCentavos) }}</small></span><b>{{ price(item.subtotalCentavos) }}</b></div> }</div>
            <div class="total-line"><span>Total</span><strong>{{ price(currentCart.subtotalCentavos) }}</strong></div>
          </aside>
        </div>
      }
    </section>
  `,
  styles: [`
    .checkout-page { padding: 1.8rem 0 4rem; }
    .back-link { display: inline-block; margin-bottom: 1.3rem; color: var(--muted); font-size: .84rem; font-weight: 700; text-decoration: none; }
    .page-heading { margin-bottom: 1.4rem; }
    .page-heading h1, .receipt h1 { margin: .3rem 0; font-size: clamp(2rem, 4vw, 2.8rem); letter-spacing: -.05em; }
    .page-heading > p:last-child, .receipt-intro { color: var(--muted); line-height: 1.55; }
    .checkout-layout { display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(17rem, .8fr); align-items: start; gap: 1.2rem; }
    .payment-card, .summary-card { padding: 1.2rem; border: 1px solid var(--line); border-radius: var(--radius-lg); background: #fff; }
    .card-heading { display: flex; align-items: flex-start; gap: .75rem; margin-bottom: 1.1rem; }
    .step { display: grid; flex: 0 0 auto; width: 1.8rem; aspect-ratio: 1; place-items: center; border-radius: 50%; background: var(--accent-soft); color: var(--accent); font-weight: 800; }
    .card-heading h2, .summary-card h2 { margin: 0; font-size: 1.1rem; }
    .card-heading p { margin: .25rem 0 0; color: var(--muted); font-size: .83rem; }
    .method-list { display: grid; gap: .6rem; }
    .method-option { display: flex; align-items: center; gap: .75rem; padding: .8rem; border: 1px solid var(--line); border-radius: .8rem; cursor: pointer; }
    .method-option.selected { border-color: var(--accent); background: var(--accent-soft); }
    .method-option input { accent-color: var(--accent); }
    .method-icon { display: grid; width: 2.3rem; aspect-ratio: 1; flex: 0 0 auto; place-items: center; border-radius: .7rem; background: var(--surface-soft); color: var(--accent); }
    .method-option strong, .method-option small { display: block; }
    .method-option strong, .no-method strong { font-size: .86rem; }
    .method-option small { margin-top: .15rem; color: var(--muted); font-size: .76rem; }
    .text-button { margin: .75rem 0 0; padding: 0; border: 0; background: transparent; color: var(--accent); font-size: .8rem; font-weight: 700; cursor: pointer; }
    .text-button:disabled, button:disabled { opacity: .6; cursor: wait; }
    .no-method { display: flex; align-items: center; gap: .75rem; padding: .9rem; border: 1px dashed var(--line-strong); border-radius: .8rem; flex-wrap: wrap; }
    .no-method > div { flex: 1; min-width: 12rem; }
    .no-method p { margin: .2rem 0 0; color: var(--muted); font-size: .8rem; line-height: 1.45; }
    .digital-info { display: flex; gap: .6rem; margin: 1.1rem 0; padding: .8rem; border-radius: .7rem; background: var(--surface-soft); }
    .digital-info > span { color: var(--success); font-weight: 900; }
    .digital-info p { margin: 0; color: var(--muted); font-size: .79rem; line-height: 1.5; }
    .field-error, .form-alert { color: var(--danger); font-size: .83rem; }
    .form-alert { margin: 1rem 0; padding: .8rem; border: 1px solid #efc8c8; border-radius: .65rem; background: #fff3f3; }
    .pay-button { width: 100%; margin-top: .3rem; }
    .summary-card { position: sticky; top: 5.5rem; }
    .summary-card h2 { margin: .3rem 0 1rem; }
    .summary-items { display: grid; gap: .8rem; }
    .summary-line { display: flex; justify-content: space-between; gap: .8rem; color: var(--muted-ink); font-size: .82rem; }
    .summary-line span { display: grid; gap: .15rem; }
    .summary-line strong { font-size: .83rem; }
    .summary-line small { color: var(--muted); }
    .summary-line b { white-space: nowrap; }
    .total-line { display: flex; justify-content: space-between; margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--line); font-weight: 800; }
    .state-panel { min-height: 20rem; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 2rem; border: 1px dashed var(--line-strong); border-radius: var(--radius-lg); text-align: center; }
    .state-panel p { max-width: 27rem; color: var(--muted); line-height: 1.55; }
    .state-icon { display: grid; width: 2.7rem; aspect-ratio: 1; place-items: center; border-radius: 50%; background: var(--accent-soft); color: var(--accent); font-size: 1.25rem; }
    .loader { width: 2rem; aspect-ratio: 1; border: 3px solid var(--line); border-top-color: var(--accent); border-radius: 50%; animation: spin .8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    .receipt { max-width: 48rem; margin: 1rem auto; padding: clamp(1.2rem, 4vw, 2.4rem); border: 1px solid var(--line); border-radius: var(--radius-lg); background: #fff; box-shadow: var(--shadow-soft); }
    .success-icon { display: grid; width: 3rem; aspect-ratio: 1; place-items: center; margin-bottom: 1rem; border-radius: 50%; background: #e8f7ed; color: var(--success); font-size: 1.4rem; font-weight: 900; }
    .receipt-intro { margin-bottom: 1.2rem; }
    .receipt-lines { display: grid; gap: .55rem; }
    .key-line { display: flex; align-items: center; justify-content: space-between; gap: .8rem; padding: .8rem; border: 1px solid var(--line); border-radius: .7rem; flex-wrap: wrap; }
    .key-line strong, .key-line small { display: block; }
    .key-line small { margin-top: .2rem; color: var(--muted); font-size: .75rem; }
    .key-line code { overflow-wrap: anywhere; padding: .4rem .55rem; border-radius: .4rem; background: var(--surface-soft); color: var(--ink); font-size: .82rem; }
    .receipt-summary { display: grid; grid-template-columns: 1fr auto; gap: .65rem; margin-top: 1rem; padding-top: 1rem; border-top: 1px solid var(--line); color: var(--muted); font-size: .85rem; }
    .receipt-summary strong { color: var(--ink); text-align: right; }
    .receipt-actions { display: flex; gap: .7rem; margin-top: 1.4rem; flex-wrap: wrap; }
    @media (max-width: 700px) { .checkout-layout { grid-template-columns: 1fr; } .summary-card { position: static; } }
    @media (prefers-reduced-motion: reduce) { .loader { animation: none; } }
  `],
})
export class CheckoutPage implements OnInit {
  private readonly builder = inject(FormBuilder);
  private readonly checkoutService = inject(CheckoutService);
  private readonly cartService = inject(CartService);

  protected readonly state = signal<'loading' | 'ready' | 'error'>('loading');
  protected readonly cart = signal<Carrito | null>(null);
  protected readonly methods = signal<MetodoPago[]>([]);
  protected readonly result = signal<Checkout | null>(null);
  protected readonly errorMessage = signal('');
  protected readonly creatingMethod = signal(false);
  protected readonly paying = signal(false);
  protected readonly form = this.builder.nonNullable.group({ metodoPagoId: ['', Validators.required] });

  ngOnInit(): void { this.loadCheckout(); }

  protected loadCheckout(): void {
    this.state.set('loading');
    this.errorMessage.set('');
    forkJoin({ cart: this.cartService.getCart(), methods: this.checkoutService.paymentMethods() }).subscribe({
      next: ({ cart, methods }) => {
        this.cart.set(cart);
        this.methods.set(methods);
        const selected = methods.find((method) => method.activo);
        this.form.controls.metodoPagoId.setValue(selected?.id ?? '');
        this.state.set('ready');
      },
      error: (error: unknown) => {
        this.errorMessage.set(mensajeAmigable(error, 'No pudimos preparar el checkout.'));
        this.state.set('error');
      },
    });
  }

  protected createMethod(): void {
    this.creatingMethod.set(true);
    this.errorMessage.set('');
    this.checkoutService.createSimulatedMethod().subscribe({
      next: (method) => {
        this.methods.update((methods) => [...methods, method]);
        this.form.controls.metodoPagoId.setValue(method.id);
        this.creatingMethod.set(false);
      },
      error: (error: unknown) => {
        this.errorMessage.set(mensajeAmigable(error, 'No pudimos crear el método simulado.'));
        this.creatingMethod.set(false);
      },
    });
  }

  protected submit(): void {
    this.errorMessage.set('');
    if (this.form.invalid || !this.form.controls.metodoPagoId.value) { this.form.markAllAsTouched(); return; }
    this.paying.set(true);
    this.checkoutService.checkout(this.form.controls.metodoPagoId.value).subscribe({
      next: (checkout) => { this.result.set(checkout); this.paying.set(false); },
      error: (error: unknown) => { this.errorMessage.set(mensajeAmigable(error, 'No pudimos completar la compra.')); this.paying.set(false); },
    });
  }

  protected fieldError(): string {
    const control = this.form.controls.metodoPagoId;
    return control.touched && control.hasError('required') ? 'Selecciona un método de pago.' : '';
  }

  protected hasActiveMethod(): boolean { return this.methods().some((method) => method.activo); }

  protected productName(result: Checkout, productId: string): string {
    return result.orden.detalles.find((detail) => detail.productoId === productId)?.nombreProducto ?? 'Juego digital';
  }

  protected price(cents: number): string {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(cents / 100);
  }
}
