import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { OrdersService } from './orders.service';
import type { OrderDetail, OrderState } from '../../core/api/models';
import { ServiceError } from '../../core/api/api-client.service';

@Component({ standalone: true, imports: [RouterLink], template: `
  <p class="breadcrumbs"><a routerLink="/ordenes">Órdenes</a><span>/</span><span>Detalle</span></p>
  @if (state === 'loading') { <div class="load-state"><span class="spinner"></span><p>Cargando el detalle de la orden…</p></div> }
  @else if (state === 'not-found') { <div class="empty-state"><h2>No encontramos esa orden</h2><p>Verifica el identificador o vuelve al listado.</p><a class="button button-secondary" routerLink="/ordenes">Volver a órdenes</a></div> }
  @else if (state === 'error') { <div class="notice notice-error" role="alert">{{ error }} <button class="button button-quiet button-small" (click)="load()">Intentar otra vez</button></div> }
  @else if (order) {
    <section class="page-heading"><div><h1>Orden {{ order.numero }}</h1><p>{{ date(order.fecha) }} · {{ order.id }}</p></div><div class="page-actions"><a class="button button-secondary" routerLink="/ordenes">Volver al listado</a><span [class]="stateClass(order.estado)">{{ stateLabel(order.estado) }}</span></div></section>
    <div class="split-layout">
      <section class="panel"><div class="panel-head"><h2>Productos comprados</h2><span class="help-text">{{ itemCount }} unidades</span></div><div class="table-wrap bare"><table><thead><tr><th>Producto</th><th>Precio unitario</th><th>Cantidad</th><th>Subtotal</th></tr></thead><tbody>@for (line of order.detalles; track line.productoId) { <tr><td class="table-primary">{{ line.nombreProducto }}</td><td class="money">{{ money(line.precioUnitarioCentavos) }}</td><td>{{ line.cantidad }}</td><td class="money">{{ money(line.subtotalCentavos) }}</td></tr> }</tbody><tfoot><tr><th colspan="3">Total de la orden</th><th class="money">{{ money(order.totalCentavos) }}</th></tr></tfoot></table></div></section>
      <aside class="panel"><div class="panel-head"><h2>Cliente</h2></div><div class="panel-body"><dl class="customer"><dt>Nombre</dt><dd>{{ order.compradorNombre }}</dd><dt>Correo</dt><dd><a [href]="'mailto:' + order.compradorCorreo">{{ order.compradorCorreo }}</a></dd><dt>Keys asignadas</dt><dd>{{ order.keys.length }} keys digitales</dd></dl><p class="help-text">La compra digital se completa al aprobarse el pago. El cliente consulta sus keys desde su cuenta.</p></div></aside>
    </div>
  }
`, styles: [`.table-wrap.bare{border:0;border-radius:0}.table-wrap.bare th,.table-wrap.bare td{padding-inline:16px}tfoot th{border-top:1px solid var(--line-strong);border-bottom:0;color:var(--ink);text-align:right}.customer{display:grid;grid-template-columns:1fr;gap:6px;margin:0 0 20px}.customer dt{margin-top:9px;color:var(--muted);font-size:.8rem}.customer dd{margin:0;color:var(--ink);font-weight:580;overflow-wrap:anywhere}.customer a{color:var(--accent-dark)}.panel-body>.help-text{line-height:1.5}`] })
export class OrderDetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute); private readonly service = inject(OrdersService); private readonly cdr = inject(ChangeDetectorRef);
  protected state: 'loading' | 'ready' | 'error' | 'not-found' = 'loading'; protected order: OrderDetail | null = null; protected error = '';
  protected get itemCount(): number { return this.order?.detalles.reduce((sum, line) => sum + line.cantidad, 0) ?? 0; }
  ngOnInit(): void { void this.load(); }
  protected async load(): Promise<void> { this.state = 'loading'; this.error = ''; try { this.order = await this.service.detail(this.route.snapshot.paramMap.get('id')!); this.state = 'ready'; } catch (e) { if (e instanceof ServiceError && e.status === 404) this.state = 'not-found'; else { this.error = e instanceof Error ? e.message : 'No se pudo cargar la orden.'; this.state = 'error'; } } finally { this.cdr.markForCheck(); } }
  protected stateLabel(value: OrderState): string { return value === 'COMPLETADA' ? 'Completada' : value === 'CANCELADA' ? 'Cancelada' : 'Pendiente de pago'; }
  protected stateClass(value: OrderState): string { return value === 'COMPLETADA' ? 'status status-completed' : value === 'CANCELADA' ? 'status status-cancelled' : 'status status-pending'; }
  protected date(value: string): string { return new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)); }
  protected money(value: number): string { return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(value / 100); }
}
