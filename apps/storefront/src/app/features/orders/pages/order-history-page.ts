import { Component, OnInit, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { mensajeAmigable } from '../../../core/api/api-client.service';
import type { Orden } from '../../../core/api/api-models';
import { OrdersService } from '../orders.service';

@Component({
  selector: 'store-order-history-page',
  imports: [RouterLink],
  template: `
    <section class="history-page" aria-labelledby="history-title">
      <a class="back-link" routerLink="/">Catálogo</a>
      <header class="page-heading"><h1 id="history-title">Mis pedidos</h1><p>Consulta el estado de tus compras y vuelve a ver las keys.</p></header>
      @if (state() === 'loading') {
        <div class="state-panel" role="status" aria-live="polite"><span class="loader"></span><p>Cargando tus pedidos…</p></div>
      } @else if (state() === 'error') {
        <section class="state-panel" role="alert"><h2>No se pudieron cargar tus pedidos</h2><p>{{ errorMessage() }}</p><button class="button button-primary" type="button" (click)="loadOrders()">Volver a cargar</button></section>
      } @else if (state() === 'empty') {
        <section class="state-panel empty"><h2>Aún no tienes pedidos</h2><p>Tus compras aparecerán aquí después de completar el pago.</p><a class="button button-primary" routerLink="/">Ver catálogo</a></section>
      } @else {
        <div class="order-list">
          @for (order of orders(); track order.id) {
            <article class="order-card">
              <div class="order-head"><div><span class="order-number">{{ order.numero }}</span><time [attr.datetime]="order.fecha">{{ formatDate(order.fecha) }}</time></div><span class="status" [class]="'status ' + order.estado.toLowerCase()">{{ statusLabel(order.estado) }}</span></div>
              <div class="order-content"><div><strong>{{ order.detalles.length }} {{ order.detalles.length === 1 ? 'juego' : 'juegos' }}</strong><p>{{ productNames(order) }}</p></div><div class="order-total"><small>Total</small><strong>{{ price(order.totalCentavos) }}</strong></div></div>
              <a class="details-link" [routerLink]="['/cuenta/pedidos', order.id]">Ver pedido y keys</a>
            </article>
          }
        </div>
      }
    </section>
  `,
  styles: [`
    .history-page { padding: 1.8rem 0 4rem; }
    .back-link { display: inline-block; margin-bottom: 1.3rem; color: var(--muted); font-size: .84rem; font-weight: 700; text-decoration: none; }
    .page-heading { margin-bottom: 1.4rem; }
    .page-heading h1 { margin: 0 0 .35rem; font-size: 2.25rem; letter-spacing: -.03em; }
    .page-heading p:last-child { color: var(--muted); line-height: 1.55; }
    .order-list { display: grid; gap: .85rem; }
    .order-card { padding: 1.1rem 1.2rem; border: 1px solid var(--line); border-radius: var(--radius-lg); background: #fff; }
    .order-head { display: flex; justify-content: space-between; align-items: flex-start; gap: .8rem; padding-bottom: .85rem; border-bottom: 1px solid var(--line); }
    .order-head > div { display: flex; flex-direction: column; gap: .2rem; }
    .order-number { color: var(--ink); font-size: .9rem; font-weight: 800; }
    time { color: var(--muted); font-size: .77rem; }
    .status { padding: .32rem .55rem; border-radius: 99px; font-size: .72rem; font-weight: 800; white-space: nowrap; }
    .completada { background: #e8f7ed; color: #24613e; }
    .pendiente_pago { background: #fff5dd; color: #835a08; }
    .cancelada { background: #fff0f0; color: #842e2e; }
    .order-content { display: flex; justify-content: space-between; gap: 1rem; padding: .9rem 0; }
    .order-content p { margin: .3rem 0 0; color: var(--muted); font-size: .83rem; line-height: 1.5; }
    .order-total { display: grid; align-content: start; gap: .25rem; text-align: right; white-space: nowrap; }
    .order-total small { color: var(--muted); font-size: .72rem; }
    .details-link { display: inline-flex; align-items: center; gap: .4rem; padding-top: .75rem; border-top: 1px solid var(--line); color: var(--accent); font-size: .83rem; font-weight: 800; text-decoration: none; }
    .state-panel { min-height: 16rem; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 2rem 1rem; text-align: center; }
    .state-panel h2 { margin: 0 0 .35rem; }
    .state-panel p { max-width: 28rem; color: var(--muted); line-height: 1.55; }
    .loader { width: 2rem; aspect-ratio: 1; border: 3px solid var(--line); border-top-color: var(--accent); border-radius: 50%; animation: spin .8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    @media (max-width: 480px) { .order-card { padding: .9rem; } .order-head { align-items: flex-start; } .order-content { align-items: flex-start; } .page-heading h1 { font-size: 1.9rem; } }
    @media (prefers-reduced-motion: reduce) { .loader { animation: none; } }
  `],
})
export class OrderHistoryPage implements OnInit {
  private readonly service = inject(OrdersService);
  protected readonly state = signal<'loading' | 'ready' | 'empty' | 'error'>('loading');
  protected readonly orders = signal<Orden[]>([]);
  protected readonly errorMessage = signal('');

  ngOnInit(): void { this.loadOrders(); }

  protected loadOrders(): void {
    this.state.set('loading');
    this.errorMessage.set('');
    this.service.list().subscribe({
      next: (orders) => { this.orders.set(orders); this.state.set(orders.length ? 'ready' : 'empty'); },
      error: (error: unknown) => { this.errorMessage.set(mensajeAmigable(error, 'No pudimos cargar tus pedidos.')); this.state.set('error'); },
    });
  }

  protected statusLabel(status: Orden['estado']): string {
    return ({ COMPLETADA: 'Completada', PENDIENTE_PAGO: 'Pendiente de pago', CANCELADA: 'Cancelada' })[status];
  }

  protected productNames(order: Orden): string {
    const names = order.detalles.map((detail) => detail.nombreProducto);
    return names.length > 3 ? `${names.slice(0, 3).join(', ')} y ${names.length - 3} más` : names.join(', ');
  }

  protected formatDate(value: string): string {
    return new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium' }).format(new Date(value));
  }

  protected price(cents: number): string {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(cents / 100);
  }
}
