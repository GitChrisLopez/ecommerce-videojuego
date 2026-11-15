import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { StoreApiError, mensajeAmigable } from '../../../core/api/api-client.service';
import type { OrdenDetalle } from '../../../core/api/api-models';
import { OrdersService } from '../orders.service';

@Component({
  selector: 'store-order-detail-page',
  imports: [RouterLink],
  template: `
    <section class="detail-page" aria-labelledby="order-title">
      <a class="back-link" routerLink="/cuenta/pedidos">← Volver a mis pedidos</a>
      @if (state() === 'loading') {
        <div class="state-panel" role="status" aria-live="polite"><span class="loader"></span><p>Cargando el detalle del pedido…</p></div>
      } @else if (state() === 'error') {
        <section class="state-panel" role="alert"><span class="state-icon">!</span><h1>No pudimos mostrar este pedido</h1><p>{{ errorMessage() }}</p><a class="button button-secondary" routerLink="/cuenta/pedidos">Volver a mis pedidos</a></section>
      } @else if (order(); as currentOrder) {
        <header class="order-heading"><p class="eyebrow">DETALLE DE COMPRA</p><div class="title-row"><div><h1 id="order-title">{{ currentOrder.numero }}</h1><p>{{ formatDate(currentOrder.fecha) }}</p></div><span class="status" [class]="'status ' + currentOrder.estado.toLowerCase()">{{ statusLabel(currentOrder.estado) }}</span></div></header>
        <div class="detail-layout">
          <section class="products-card" aria-labelledby="products-title"><h2 id="products-title">Juegos de esta orden</h2>
            @for (item of currentOrder.detalles; track item.productoId) {
              <article class="order-item"><div><a [routerLink]="['/juegos', item.productoId]">{{ item.nombreProducto }}</a><small>{{ item.cantidad }} × {{ price(item.precioUnitarioCentavos) }}</small></div><strong>{{ price(item.subtotalCentavos) }}</strong></article>
            }
            <div class="order-total"><span>Total pagado</span><strong>{{ price(currentOrder.totalCentavos) }}</strong></div>
          </section>
          <aside class="keys-card" aria-labelledby="keys-title"><p class="eyebrow">ENTREGA DIGITAL</p><h2 id="keys-title">Tus keys</h2>
            @if (currentOrder.estado === 'COMPLETADA' && currentOrder.keys.length) {
              <p class="keys-intro">Copia las keys para activar tus juegos. También puedes volver a esta pantalla desde Mis pedidos.</p>
              <div class="key-list">@for (key of currentOrder.keys; track key.id) { <div class="key-item"><strong>{{ productName(currentOrder, key.productoId) }}</strong><code>{{ key.clave }}</code></div> }</div>
            } @else if (currentOrder.estado === 'CANCELADA') {
              <p class="notice">Esta orden no se completó, así que no se asignaron keys. Puedes volver al catálogo e intentarlo con otro método simulado.</p><a class="button button-secondary" routerLink="/">Ir al catálogo</a>
            } @else {
              <p class="notice">El pago aún está pendiente. Las keys aparecerán aquí cuando se complete la compra.</p>
            }
          </aside>
        </div>
      }
    </section>
  `,
  styles: [`
    .detail-page { padding: 1.8rem 0 4rem; }
    .back-link { display: inline-block; margin-bottom: 1.3rem; color: var(--muted); font-size: .84rem; font-weight: 700; text-decoration: none; }
    .order-heading { margin-bottom: 1.35rem; }
    .title-row { display: flex; align-items: center; justify-content: space-between; gap: 1rem; }
    .title-row h1 { margin: .3rem 0; font-size: clamp(1.8rem, 4vw, 2.65rem); letter-spacing: -.045em; }
    .title-row p { margin: 0; color: var(--muted); font-size: .84rem; }
    .status { padding: .36rem .6rem; border-radius: 99px; font-size: .74rem; font-weight: 800; white-space: nowrap; }
    .completada { background: #e8f7ed; color: #24613e; }
    .pendiente_pago { background: #fff5dd; color: #835a08; }
    .cancelada { background: #fff0f0; color: #842e2e; }
    .detail-layout { display: grid; grid-template-columns: minmax(0, 1.1fr) minmax(18rem, .9fr); align-items: start; gap: 1rem; }
    .products-card, .keys-card { padding: 1.2rem; border: 1px solid var(--line); border-radius: var(--radius-lg); background: #fff; }
    .products-card h2, .keys-card h2 { margin: 0 0 1rem; font-size: 1.1rem; }
    .order-item { display: flex; justify-content: space-between; gap: .8rem; padding: .8rem 0; border-bottom: 1px solid var(--line); }
    .order-item > div { display: grid; gap: .22rem; }
    .order-item a { color: var(--ink); font-size: .86rem; font-weight: 800; text-decoration: none; }
    .order-item a:hover { color: var(--accent); }
    .order-item small { color: var(--muted); font-size: .77rem; }
    .order-item > strong { font-size: .86rem; white-space: nowrap; }
    .order-total { display: flex; justify-content: space-between; padding-top: .95rem; font-weight: 800; }
    .keys-card { border-color: #c5dfce; background: #fbfffc; }
    .keys-intro { margin: -.35rem 0 .9rem; color: var(--muted); font-size: .82rem; line-height: 1.5; }
    .key-list { display: grid; gap: .65rem; }
    .key-item { display: grid; gap: .45rem; padding: .75rem; border: 1px solid var(--line); border-radius: .7rem; background: #fff; }
    .key-item strong { font-size: .82rem; }
    .key-item code { overflow-wrap: anywhere; color: var(--ink); font-size: .82rem; }
    .notice { margin: 0 0 1rem; color: var(--muted); font-size: .85rem; line-height: 1.55; }
    .state-panel { min-height: 20rem; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 2rem; border: 1px dashed var(--line-strong); border-radius: var(--radius-lg); text-align: center; }
    .state-panel p { max-width: 27rem; color: var(--muted); line-height: 1.55; }
    .state-icon { display: grid; width: 2.7rem; aspect-ratio: 1; place-items: center; border-radius: 50%; background: var(--accent-soft); color: var(--accent); font-size: 1.25rem; }
    .loader { width: 2rem; aspect-ratio: 1; border: 3px solid var(--line); border-top-color: var(--accent); border-radius: 50%; animation: spin .8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
    @media (max-width: 740px) { .detail-layout { grid-template-columns: 1fr; } }
    @media (max-width: 450px) { .title-row { align-items: flex-start; flex-direction: column; } }
    @media (prefers-reduced-motion: reduce) { .loader { animation: none; } }
  `],
})
export class OrderDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(OrdersService);
  protected readonly state = signal<'loading' | 'ready' | 'error'>('loading');
  protected readonly order = signal<OrdenDetalle | null>(null);
  protected readonly errorMessage = signal('');

  ngOnInit(): void {
    this.route.paramMap.subscribe((params) => {
      const id = params.get('id');
      if (!id) { void this.router.navigateByUrl('/no-encontrado'); return; }
      this.loadOrder(id);
    });
  }

  private loadOrder(id: string): void {
    this.state.set('loading');
    this.service.detail(id).subscribe({
      next: (order) => { this.order.set(order); this.state.set('ready'); },
      error: (error: unknown) => {
        if (error instanceof StoreApiError && error.status === 404) { void this.router.navigateByUrl('/no-encontrado'); return; }
        this.errorMessage.set(mensajeAmigable(error, 'No pudimos cargar este pedido.'));
        this.state.set('error');
      },
    });
  }

  protected statusLabel(status: OrdenDetalle['estado']): string {
    return ({ COMPLETADA: 'Completada', PENDIENTE_PAGO: 'Pendiente de pago', CANCELADA: 'Cancelada' })[status];
  }

  protected productName(order: OrdenDetalle, productId: string): string {
    return order.detalles.find((detail) => detail.productoId === productId)?.nombreProducto ?? 'Juego digital';
  }

  protected formatDate(value: string): string {
    return new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value));
  }

  protected price(cents: number): string {
    return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(cents / 100);
  }
}
