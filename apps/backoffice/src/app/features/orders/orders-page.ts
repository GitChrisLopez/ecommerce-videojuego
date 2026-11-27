import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { OrdersService } from './orders.service';
import type { Order, OrderState } from '../../core/api/models';
import { ServiceError } from '../../core/api/api-client.service';

@Component({ standalone: true, imports: [RouterLink, FormsModule], template: `
  <section class="page-heading"><div><h1>Órdenes</h1><p>Consulta compras digitales por estado, fecha o correo del cliente.</p></div></section>
  @if (state === 'loading') { <div class="load-state"><span class="spinner"></span><p>Cargando órdenes…</p></div> }
  @else if (state === 'error') { <div class="notice notice-error" role="alert">No se pudieron cargar las órdenes. {{ error }} <button class="button button-quiet button-small" (click)="load()">Volver a cargar</button></div> }
  @else {
    <div class="toolbar">
      <label class="field compact"><span class="field-label">Estado</span><select class="filter-control" [(ngModel)]="status"><option value="">Todos</option><option value="PENDIENTE_PAGO">Pendiente de pago</option><option value="COMPLETADA">Completada</option><option value="CANCELADA">Cancelada</option></select></label>
      <label class="field compact"><span class="field-label">Desde</span><input class="filter-control" type="date" [(ngModel)]="from"></label>
      <label class="field compact"><span class="field-label">Hasta</span><input class="filter-control" type="date" [(ngModel)]="to"></label>
      <label class="field"><span class="field-label">Correo del cliente</span><input class="filter-control" type="email" [(ngModel)]="email" placeholder="nombre@correo.com"></label>
      <button class="button button-primary button-small" (click)="apply()">Aplicar filtros</button><button class="button button-secondary button-small" (click)="clear()">Limpiar</button>
    </div>
    @if (filtered.length) { <div class="table-wrap"><table><thead><tr><th>Orden</th><th>Cliente</th><th>Fecha</th><th>Estado</th><th>Artículos</th><th>Total</th><th></th></tr></thead><tbody>@for (order of pageItems; track order.id) { <tr><td><span class="table-primary">{{ order.numero }}</span><small class="table-subtle">{{ order.id }}</small></td><td><span class="table-primary">{{ order.compradorNombre }}</span><small class="table-subtle">{{ order.compradorCorreo }}</small></td><td>{{ date(order.fecha) }}</td><td><span [class]="stateClass(order.estado)">{{ stateLabel(order.estado) }}</span></td><td>{{ itemCount(order) }}</td><td class="money table-primary">{{ money(order.totalCentavos) }}</td><td><a class="button button-secondary button-small" [routerLink]="['/ordenes', order.id]">Ver detalle</a></td></tr> }</tbody></table></div>
      <div class="page-footer"><span>{{ filtered.length }} orden{{ filtered.length === 1 ? '' : 'es' }} · página {{ page }} de {{ pageCount }}</span><div class="pagination"><button [disabled]="page <= 1" (click)="page = page - 1">Anterior</button><button [disabled]="page >= pageCount" (click)="page = page + 1">Siguiente</button></div></div>
    } @else { <div class="empty-state"><h2>{{ hasFilters ? 'No hay órdenes con estos filtros' : 'Todavía no hay órdenes' }}</h2><p>{{ hasFilters ? 'Prueba con otro periodo, estado o correo.' : 'Cuando un cliente complete una compra, aparecerá aquí.' }}</p></div> }
  }
`, styles: [`.toolbar{align-items:end}.toolbar .button{white-space:nowrap}`] })
export class OrdersPage implements OnInit {
  private readonly service = inject(OrdersService); private readonly cdr = inject(ChangeDetectorRef);
  protected state: 'loading' | 'ready' | 'error' = 'loading'; protected error = ''; protected orders: Order[] = []; protected filtered: Order[] = []; protected page = 1; protected readonly pageSize = 20;
  protected status: '' | OrderState = ''; protected from = ''; protected to = ''; protected email = ''; protected hasFilters = false;
  protected get pageCount(): number { return Math.max(1, Math.ceil(this.filtered.length / this.pageSize)); }
  protected get pageItems(): Order[] { return this.filtered.slice((this.page - 1) * this.pageSize, this.page * this.pageSize); }
  ngOnInit(): void { void this.load(); }
  protected async load(): Promise<void> { this.state = 'loading'; this.error = ''; try { this.orders = await this.service.list(); this.filtered = this.orders; this.state = 'ready'; } catch (e) { this.error = e instanceof ServiceError ? e.message : 'Inténtalo de nuevo.'; this.state = 'error'; } finally { this.cdr.markForCheck(); } }
  protected async apply(): Promise<void> { this.state = 'loading'; this.error = ''; this.page = 1; this.hasFilters = Boolean(this.status || this.from || this.to || this.email.trim()); try { this.filtered = await this.service.list({ estado: this.status || undefined, desde: this.from || undefined, hasta: this.to || undefined, correoCliente: this.email.trim() || undefined }); this.state = 'ready'; } catch (e) { this.error = e instanceof Error ? e.message : 'No se pudieron aplicar los filtros.'; this.state = 'error'; } finally { this.cdr.markForCheck(); } }
  protected async clear(): Promise<void> { this.status = ''; this.from = ''; this.to = ''; this.email = ''; this.hasFilters = false; await this.apply(); }
  protected stateLabel(value: OrderState): string { return value === 'COMPLETADA' ? 'Completada' : value === 'CANCELADA' ? 'Cancelada' : 'Pendiente de pago'; }
  protected stateClass(value: OrderState): string { return value === 'COMPLETADA' ? 'status status-completed' : value === 'CANCELADA' ? 'status status-cancelled' : 'status status-pending'; }
  protected itemCount(order: Order): number { return order.detalles.reduce((sum, item) => sum + item.cantidad, 0); }
  protected date(value: string): string { return new Intl.DateTimeFormat('es-MX', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)); }
  protected money(value: number): string { return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(value / 100); }
}
