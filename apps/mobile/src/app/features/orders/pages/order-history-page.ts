import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { mensajeAmigable } from '../../../core/api/api-client.service';
import type { Orden } from '../../../core/api/api-models';
import { OrdersService } from '../orders.service';

@Component({
  selector: 'mobile-order-history-page',
  imports: [DatePipe, RouterLink],
  template: `
    <section class="orders-page" aria-labelledby="orders-title">
      <h1 id="orders-title">Mis compras</h1>
      @if (state() === 'loading') {
        <div class="state" aria-live="polite" aria-busy="true"><span class="spinner" aria-hidden="true"></span><p>Cargando tus compras…</p></div>
      } @else if (state() === 'error') {
        <section class="state" role="alert"><h2>No pudimos cargar tus compras</h2><p>{{ errorMessage() }}</p><button class="button button-secondary" type="button" (click)="load()">Volver a intentar</button></section>
      } @else if (state() === 'empty') {
        <section class="state"><h2>Aún no tienes compras</h2><p>Cuando completes una compra, la orden y sus keys aparecerán aquí.</p><a class="button button-primary" routerLink="/tienda">Explorar juegos</a></section>
      } @else {
        <div class="order-list">
          @for (order of orders(); track order.id) {
            <a class="order-row" [routerLink]="['/cuenta/pedidos', order.id]">
              <div><strong>Orden {{ order.numero }}</strong><time [dateTime]="order.fecha">{{ order.fecha | date:'d MMM y, HH:mm' }}</time></div>
              <div class="order-meta"><span>{{ order.detalles.length }} {{ order.detalles.length === 1 ? 'juego' : 'juegos' }}</span><strong>{{ price(order.totalCentavos) }}</strong><span class="status" [attr.data-status]="order.estado">{{ statusLabel(order.estado) }}</span></div>
            </a>
          }
        </div>
      }
    </section>
  `,
  styles: [`
    .orders-page { display: grid; align-content: start; gap: 1rem; }
    h1 { margin: 0; font-size: clamp(1.8rem, 7vw, 2.35rem); letter-spacing: -.04em; }
    .order-list { display: grid; gap: .6rem; }
    .order-row { display: grid; gap: .6rem; padding: .85rem; border: 1px solid var(--line); border-radius: .8rem; background: var(--surface); color: var(--ink); text-decoration: none; }
    .order-row:hover { border-color: var(--accent); }
    .order-row > div:first-child { display: grid; gap: .2rem; }
    .order-row strong { font-size: .85rem; }
    time { color: var(--muted); font-size: .72rem; }
    .order-meta { display: flex; align-items: center; flex-wrap: wrap; gap: .5rem .7rem; color: var(--muted); font-size: .73rem; }
    .order-meta strong { margin-left: auto; color: var(--ink); font-variant-numeric: tabular-nums; }
    .status { padding: .2rem .42rem; border-radius: .35rem; background: var(--accent-soft); color: var(--accent); font-size: .66rem; font-weight: 750; }
    .status[data-status="CANCELADA"] { background: #fff0f0; color: var(--danger); }
    .state { display: grid; min-height: 14rem; justify-items: center; align-content: center; gap: .65rem; padding: 1.3rem; border: 1px dashed var(--line-strong); border-radius: .95rem; background: #fff; text-align: center; }
    .state h2 { margin: 0; font-size: 1.1rem; }
    .state p { max-width: 27rem; margin: 0; color: var(--muted); font-size: .85rem; line-height: 1.5; }
    .spinner { width: 1.45rem; height: 1.45rem; border: 2px solid var(--accent-soft); border-top-color: var(--accent); border-radius: 50%; animation: spin .9s linear infinite; }
    @keyframes spin { to { transform: rotate(1turn); } }
    @media (min-width: 760px) { .order-row { grid-template-columns: 1fr auto; align-items: center; padding: 1rem; } }
    @media (prefers-reduced-motion: reduce) { .spinner { animation: none; } }
  `],
})
export class OrderHistoryPage implements OnInit {
  private readonly service = inject(OrdersService);
  protected readonly orders = signal<Orden[]>([]);
  protected readonly state = signal<'loading' | 'ready' | 'empty' | 'error'>('loading');
  protected readonly errorMessage = signal('');

  ngOnInit(): void { this.load(); }

  protected load(): void {
    this.state.set('loading');
    this.errorMessage.set('');
    this.service.list().subscribe({
      next: (orders) => { this.orders.set(orders); this.state.set(orders.length ? 'ready' : 'empty'); },
      error: (error: unknown) => { this.errorMessage.set(mensajeAmigable(error)); this.state.set('error'); },
    });
  }

  protected statusLabel(status: Orden['estado']): string {
    return status === 'COMPLETADA' ? 'Completada' : status === 'CANCELADA' ? 'Cancelada' : 'Pendiente de pago';
  }

  protected price(cents: number): string { return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(cents / 100); }
}
