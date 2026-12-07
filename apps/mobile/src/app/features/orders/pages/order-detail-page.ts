import { DatePipe } from '@angular/common';
import { Component, OnInit, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { mensajeAmigable } from '../../../core/api/api-client.service';
import type { OrdenDetalle } from '../../../core/api/api-models';
import { OrdersService } from '../orders.service';

@Component({
  selector: 'mobile-order-detail-page',
  imports: [DatePipe, RouterLink],
  template: `
    @if (state() === 'loading') {
      <div class="state" aria-live="polite" aria-busy="true"><span class="spinner" aria-hidden="true"></span><p>Cargando el detalle…</p></div>
    } @else if (state() === 'not-found') {
      <section class="state"><h1>No encontramos esa orden</h1><p>Revisa la dirección o vuelve a tu historial.</p><a class="button button-primary" routerLink="/cuenta/pedidos">Ver mis compras</a></section>
    } @else if (state() === 'error') {
      <section class="state" role="alert"><h1>No pudimos cargar la orden</h1><p>{{ errorMessage() }}</p><button class="button button-secondary" type="button" (click)="load()">Volver a intentar</button></section>
    } @else if (order(); as current) {
      <section class="order-detail" aria-labelledby="order-title">
        <a class="back-link" routerLink="/cuenta/pedidos">Volver a mis compras</a>
        <div class="order-heading"><div><h1 id="order-title">Orden {{ current.numero }}</h1><time [dateTime]="current.fecha">{{ current.fecha | date:'d MMMM y, HH:mm' }}</time></div><span class="status" [attr.data-status]="current.estado">{{ statusLabel(current.estado) }}</span></div>
        <section class="detail-section" aria-labelledby="items-title"><h2 id="items-title">Juegos</h2>
          @for (item of current.detalles; track item.productoId) {
            <div class="line-item"><div><strong>{{ item.nombreProducto }}</strong><small>{{ item.cantidad }} × {{ price(item.precioUnitarioCentavos) }}</small></div><b>{{ price(item.subtotalCentavos) }}</b></div>
          }
          <div class="total-line"><span>Total</span><strong>{{ price(current.totalCentavos) }}</strong></div>
        </section>
        @if (current.estado === 'COMPLETADA') {
          <section class="detail-section" aria-labelledby="keys-title"><h2 id="keys-title">Keys digitales</h2>
            @if (current.keys.length) {
              <div class="key-list">
                @for (key of current.keys; track key.id) {
                  <div class="key-row"><div><strong>{{ productName(current, key.productoId) }}</strong><small>Key de esta compra</small></div><code>{{ revealed().has(key.id) ? key.clave : mask(key.clave) }}</code><button type="button" class="key-button" (click)="toggle(key.id)">{{ revealed().has(key.id) ? 'Ocultar' : 'Mostrar' }}</button></div>
                }
              </div>
              <p class="help-text">También puedes guardar una copia cifrada desde tu Biblioteca para consultarla sin conexión.</p>
              <a class="button button-secondary" routerLink="/biblioteca">Abrir biblioteca</a>
            } @else {
              <p class="help-text">Esta orden todavía no tiene keys asignadas.</p>
            }
          </section>
        } @else {
          <p class="help-text">Las keys se asignan solo cuando el pago queda aprobado.</p>
        }
      </section>
    }
  `,
  styles: [`
    .order-detail { display: grid; align-content: start; gap: .9rem; }
    .back-link { width: fit-content; color: var(--muted-ink); font-size: .78rem; font-weight: 700; text-decoration: none; }
    .order-heading { display: flex; align-items: center; justify-content: space-between; gap: .65rem; }
    h1 { margin: 0; font-size: clamp(1.55rem, 6vw, 2.1rem); letter-spacing: -.04em; overflow-wrap: anywhere; }
    time { display: block; margin-top: .28rem; color: var(--muted); font-size: .74rem; }
    .status { flex: 0 0 auto; padding: .28rem .48rem; border-radius: .4rem; background: var(--accent-soft); color: var(--accent); font-size: .68rem; font-weight: 750; }
    .status[data-status="CANCELADA"] { background: #fff0f0; color: var(--danger); }
    .detail-section { display: grid; gap: .6rem; padding: .9rem; border: 1px solid var(--line); border-radius: .85rem; background: var(--surface); }
    .detail-section h2 { margin: 0; font-size: 1rem; }
    .line-item { display: flex; justify-content: space-between; gap: .7rem; padding-bottom: .55rem; border-bottom: 1px solid var(--line); }
    .line-item div { display: grid; gap: .2rem; min-width: 0; }
    .line-item strong { font-size: .82rem; }
    .line-item small { color: var(--muted); font-size: .7rem; }
    .line-item b { flex: 0 0 auto; font-size: .8rem; font-variant-numeric: tabular-nums; }
    .total-line { display: flex; justify-content: space-between; font-size: .84rem; font-weight: 800; }
    .key-list { display: grid; gap: .55rem; }
    .key-row { display: grid; grid-template-columns: minmax(0, 1fr) auto; align-items: center; gap: .45rem; padding: .7rem; border: 1px solid var(--line); border-radius: .65rem; }
    .key-row div { display: grid; gap: .16rem; }
    .key-row strong { font-size: .8rem; }
    .key-row small { color: var(--muted); font-size: .68rem; }
    .key-row code { grid-column: 1 / -1; overflow-wrap: anywhere; color: var(--ink); font-family: ui-monospace, SFMono-Regular, Consolas, monospace; font-size: .82rem; }
    .key-button { grid-column: 2; grid-row: 1; min-height: 2rem; padding: .3rem .5rem; border: 1px solid var(--line-strong); border-radius: .45rem; background: #fff; color: var(--muted-ink); font-size: .7rem; font-weight: 700; cursor: pointer; }
    .help-text { margin: 0; color: var(--muted); font-size: .76rem; line-height: 1.5; }
    .state { display: grid; min-height: 14rem; justify-items: center; align-content: center; gap: .65rem; padding: 1.4rem; border: 1px dashed var(--line-strong); border-radius: .95rem; background: #fff; text-align: center; }
    .state h1 { font-size: 1.2rem; }
    .state p { max-width: 27rem; margin: 0; color: var(--muted); font-size: .85rem; line-height: 1.5; }
    .spinner { width: 1.45rem; height: 1.45rem; border: 2px solid var(--accent-soft); border-top-color: var(--accent); border-radius: 50%; animation: spin .9s linear infinite; }
    @keyframes spin { to { transform: rotate(1turn); } }
    @media (min-width: 760px) { .order-detail { max-width: 52rem; margin-inline: auto; } .detail-section { padding: 1.1rem; } }
    @media (prefers-reduced-motion: reduce) { .spinner { animation: none; } }
  `],
})
export class OrderDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly orders = inject(OrdersService);
  protected readonly order = signal<OrdenDetalle | null>(null);
  protected readonly state = signal<'loading' | 'ready' | 'not-found' | 'error'>('loading');
  protected readonly errorMessage = signal('');
  protected readonly revealed = signal(new Set<string>());

  ngOnInit(): void { this.load(); }

  protected load(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) { this.state.set('not-found'); return; }
    this.state.set('loading');
    this.orders.detail(id).subscribe({
      next: (order) => { this.order.set(order); this.state.set('ready'); },
      error: (error: unknown) => {
        if (error && typeof error === 'object' && 'status' in error && error.status === 404) this.state.set('not-found');
        else { this.errorMessage.set(mensajeAmigable(error)); this.state.set('error'); }
      },
    });
  }

  protected toggle(id: string): void { this.revealed.update((current) => { const next = new Set(current); if (next.has(id)) next.delete(id); else next.add(id); return next; }); }
  protected mask(value: string): string { return value.replace(/[A-Z0-9]/gi, '•'); }
  protected productName(order: OrdenDetalle, id: string): string { return order.detalles.find((item) => item.productoId === id)?.nombreProducto ?? 'Videojuego'; }
  protected statusLabel(status: OrdenDetalle['estado']): string { return status === 'COMPLETADA' ? 'Completada' : status === 'CANCELADA' ? 'Cancelada' : 'Pendiente de pago'; }
  protected price(cents: number): string { return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(cents / 100); }
}
