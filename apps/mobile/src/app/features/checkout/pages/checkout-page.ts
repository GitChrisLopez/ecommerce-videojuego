import { Component, OnInit, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';
import { mensajeAmigable } from '../../../core/api/api-client.service';
import type { Carrito, MetodoPago } from '../../../core/api/api-models';
import { CartService } from '../../cart/cart.service';
import { CheckoutService } from '../checkout.service';

@Component({
  selector: 'mobile-checkout-page',
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <section class="checkout-page" aria-labelledby="checkout-title">
      <a class="back-link" routerLink="/carrito">Volver al carrito</a>
      <h1 id="checkout-title">Confirma tu compra</h1>
      <p class="intro">El pago es simulado. No pedimos datos de tarjeta.</p>
      @if (state() === 'loading') {
        <div class="state" aria-live="polite" aria-busy="true"><span class="spinner" aria-hidden="true"></span><p>Preparando la compra…</p></div>
      } @else if (state() === 'error') {
        <section class="state" role="alert"><h2>No pudimos preparar el pago</h2><p>{{ errorMessage() }}</p><button class="button button-secondary" type="button" (click)="load()">Volver a intentar</button></section>
      } @else if (cart()?.items?.length === 0) {
        <section class="state"><h2>No hay productos para pagar</h2><p>Agrega un juego al carrito antes de continuar.</p><a class="button button-primary" routerLink="/tienda">Explorar juegos</a></section>
      } @else if (cart(); as current) {
        <div class="checkout-layout">
          <form class="payment-form" [formGroup]="form" (ngSubmit)="submit()" novalidate>
            <h2>Método de pago</h2>
            <p class="form-intro">Elige un método de prueba. La tienda confirmará el inventario al procesar la orden.</p>
            @if (activeMethods().length) {
              <div class="method-list">
                @for (method of activeMethods(); track method.id) {
                  <label class="method-option" [class.selected]="form.controls.metodoPagoId.value === method.id">
                    <input type="radio" formControlName="metodoPagoId" [value]="method.id" />
                    <span><strong>{{ method.nombre }}</strong><small>Simulado, sin tarjeta</small></span>
                  </label>
                }
              </div>
              @if (fieldError()) { <small class="field-error">{{ fieldError() }}</small> }
              <button class="text-button" type="button" (click)="createMethod()" [disabled]="creatingMethod()">{{ creatingMethod() ? 'Creando método…' : 'Crear otro método simulado' }}</button>
            } @else {
              <div class="no-method"><p>Necesitas un método de prueba para continuar.</p><button class="button button-secondary" type="button" (click)="createMethod()" [disabled]="creatingMethod()">{{ creatingMethod() ? 'Creando método…' : 'Crear método simulado' }}</button></div>
            }
            @if (errorMessage()) { <p class="form-alert" role="alert">{{ errorMessage() }}</p> }
            <button class="button button-primary pay-button" type="submit" [disabled]="paying() || !activeMethods().length">{{ paying() ? 'Procesando…' : 'Pagar ' + price(current.subtotalCentavos) }}</button>
          </form>

          <aside class="summary" aria-labelledby="summary-title">
            <h2 id="summary-title">Resumen</h2>
            <div class="summary-items">
              @for (item of current.items; track item.productoId) {
                <div class="summary-line"><span><strong>{{ item.nombre }}</strong><small>{{ item.cantidad }} × {{ price(item.precioCentavos) }}</small></span><b>{{ price(item.subtotalCentavos) }}</b></div>
              }
            </div>
            <div class="total-line"><span>Total</span><strong>{{ price(current.subtotalCentavos) }}</strong></div>
            <p>Las keys se asignan cuando el pago queda aprobado.</p>
          </aside>
        </div>
      }
    </section>
  `,
  styles: [`
    .checkout-page { display: grid; align-content: start; gap: .65rem; }
    .back-link { width: fit-content; color: var(--muted-ink); font-size: .78rem; font-weight: 700; text-decoration: none; }
    .back-link:hover { color: var(--accent); text-decoration: underline; text-underline-offset: .18em; }
    h1 { margin: .15rem 0 0; font-size: clamp(1.75rem, 7vw, 2.35rem); letter-spacing: -.04em; }
    .intro { margin: 0 0 .55rem; color: var(--muted); font-size: .84rem; }
    .checkout-layout { display: grid; gap: .85rem; align-items: start; }
    .payment-form, .summary { display: grid; gap: .8rem; padding: 1rem; border: 1px solid var(--line); border-radius: .9rem; background: var(--surface); }
    .payment-form h2, .summary h2 { margin: 0; font-size: 1rem; }
    .form-intro { margin: -.35rem 0 0; color: var(--muted); font-size: .78rem; line-height: 1.5; }
    .method-list { display: grid; gap: .5rem; }
    .method-option { display: flex; align-items: center; gap: .65rem; padding: .7rem; border: 1px solid var(--line); border-radius: .65rem; cursor: pointer; }
    .method-option.selected { border-color: var(--accent); background: var(--accent-soft); }
    .method-option input { accent-color: var(--accent); }
    .method-option strong, .method-option small { display: block; }
    .method-option strong { font-size: .82rem; }
    .method-option small { margin-top: .15rem; color: var(--muted); font-size: .7rem; }
    .text-button { justify-self: start; padding: .2rem 0; border: 0; background: transparent; color: var(--accent); font-size: .76rem; font-weight: 700; cursor: pointer; }
    .text-button:disabled { opacity: .55; cursor: wait; }
    .no-method { display: grid; justify-items: start; gap: .55rem; padding: .85rem; border: 1px dashed var(--line-strong); border-radius: .7rem; }
    .no-method p { margin: 0; color: var(--muted-ink); font-size: .82rem; }
    .field-error, .form-alert { color: var(--danger); font-size: .76rem; }
    .form-alert { margin: 0; padding: .65rem .75rem; border: 1px solid #efc8c8; border-radius: .6rem; background: #fff3f3; line-height: 1.45; }
    .pay-button { width: 100%; }
    .summary { gap: .75rem; }
    .summary-items { display: grid; gap: .65rem; }
    .summary-line { display: flex; justify-content: space-between; gap: .7rem; color: var(--muted-ink); font-size: .77rem; }
    .summary-line span { display: grid; min-width: 0; gap: .12rem; }
    .summary-line strong { overflow-wrap: anywhere; font-size: .78rem; }
    .summary-line small { color: var(--muted); font-size: .68rem; }
    .summary-line b, .total-line strong { flex: 0 0 auto; font-variant-numeric: tabular-nums; }
    .total-line { display: flex; justify-content: space-between; gap: .7rem; padding-top: .75rem; border-top: 1px solid var(--line); font-size: .84rem; font-weight: 800; }
    .summary > p { margin: 0; color: var(--muted); font-size: .72rem; line-height: 1.45; }
    .state { display: grid; min-height: 14rem; justify-items: center; align-content: center; gap: .65rem; padding: 1.3rem; border: 1px dashed var(--line-strong); border-radius: .95rem; background: #fff; text-align: center; }
    .state h2 { margin: 0; font-size: 1.12rem; }
    .state p { max-width: 26rem; margin: 0; color: var(--muted); font-size: .85rem; line-height: 1.5; }
    .spinner { width: 1.45rem; height: 1.45rem; border: 2px solid var(--accent-soft); border-top-color: var(--accent); border-radius: 50%; animation: spin .9s linear infinite; }
    @keyframes spin { to { transform: rotate(1turn); } }
    @media (min-width: 780px) { .checkout-layout { grid-template-columns: minmax(0, 1.2fr) minmax(16rem, .8fr); } .summary { position: sticky; top: 5.2rem; } }
    @media (prefers-reduced-motion: reduce) { .spinner { animation: none; } }
  `],
})
export class CheckoutPage implements OnInit {
  private readonly formBuilder = inject(FormBuilder);
  private readonly checkoutService = inject(CheckoutService);
  private readonly cartService = inject(CartService);
  private readonly router = inject(Router);

  protected readonly state = signal<'loading' | 'ready' | 'error'>('loading');
  protected readonly cart = signal<Carrito | null>(null);
  protected readonly methods = signal<MetodoPago[]>([]);
  protected readonly errorMessage = signal('');
  protected readonly creatingMethod = signal(false);
  protected readonly paying = signal(false);
  protected readonly form = this.formBuilder.nonNullable.group({ metodoPagoId: ['', Validators.required] });

  ngOnInit(): void { this.load(); }

  protected load(): void {
    this.state.set('loading');
    this.errorMessage.set('');
    forkJoin({ cart: this.cartService.getCart(), methods: this.checkoutService.paymentMethods() }).subscribe({
      next: ({ cart, methods }) => {
        this.cart.set(cart);
        this.methods.set(methods.filter((method) => method.activo));
        this.form.controls.metodoPagoId.setValue(methods.find((method) => method.activo)?.id ?? '');
        this.state.set('ready');
      },
      error: (error: unknown) => { this.errorMessage.set(mensajeAmigable(error)); this.state.set('error'); },
    });
  }

  protected activeMethods(): MetodoPago[] { return this.methods().filter((method) => method.activo); }

  protected createMethod(): void {
    this.errorMessage.set('');
    this.creatingMethod.set(true);
    this.checkoutService.createSimulatedMethod().subscribe({
      next: (method) => {
        this.methods.update((current) => [...current.filter((item) => item.id !== method.id), method]);
        this.form.controls.metodoPagoId.setValue(method.id);
        this.creatingMethod.set(false);
      },
      error: (error: unknown) => { this.errorMessage.set(mensajeAmigable(error)); this.creatingMethod.set(false); },
    });
  }

  protected submit(): void {
    this.errorMessage.set('');
    if (this.form.invalid || !this.activeMethods().some((method) => method.id === this.form.controls.metodoPagoId.value)) {
      this.form.markAllAsTouched();
      return;
    }
    this.paying.set(true);
    this.checkoutService.checkout(this.form.controls.metodoPagoId.value).subscribe({
      next: (checkout) => {
        this.paying.set(false);
        void this.router.navigate(['/cuenta/pedidos', checkout.orden.id]);
      },
      error: (error: unknown) => { this.errorMessage.set(mensajeAmigable(error, 'No pudimos completar la compra.')); this.paying.set(false); },
    });
  }

  protected fieldError(): string {
    return this.form.controls.metodoPagoId.touched && this.form.controls.metodoPagoId.hasError('required') ? 'Selecciona un método de pago.' : '';
  }

  protected price(cents: number): string { return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(cents / 100); }
}
