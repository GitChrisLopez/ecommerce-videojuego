import { ChangeDetectorRef, Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { DashboardApi } from './dashboard-api';
import type { Product, Summary } from '../../core/api/models';
import { ServiceError } from '../../core/api/api-client.service';

@Component({ standalone: true, imports: [RouterLink], template: `
  <section class="page-heading"><div><h1>Resumen de la tienda</h1><p>Actividad y existencias para el periodo seleccionado.</p></div>
    <div class="page-actions"><label class="field"><span class="field-label">Desde</span><input class="filter-control" type="date" [value]="from" (change)="from = $any($event.target).value; load()"></label><label class="field"><span class="field-label">Hasta</span><input class="filter-control" type="date" [value]="to" (change)="to = $any($event.target).value; load()"></label></div>
  </section>
  @if (state === 'loading') { <div class="load-state" aria-live="polite"><span class="spinner"></span><p>Cargando el resumen…</p></div> }
  @else if (state === 'error') { <div class="notice notice-error" role="alert"><strong>No se pudo cargar el resumen.</strong> {{ error }} <button class="button button-quiet button-small" (click)="load()">Intentar otra vez</button></div> }
  @else if (summary) {
    <section class="metric-grid" aria-label="Indicadores del periodo">
      <div class="metric"><span class="metric-label">Órdenes recibidas</span><strong class="metric-value">{{ summary.ordenesPeriodo }}</strong><div class="metric-note">En el periodo seleccionado</div></div>
      <div class="metric"><span class="metric-label">Ventas aprobadas</span><strong class="metric-value">{{ money(summary.ventasCentavos) }}</strong><div class="metric-note">Pagos completados</div></div>
      <div class="metric"><span class="metric-label">Productos con stock bajo</span><strong class="metric-value">{{ summary.productosStockBajo }}</strong><div class="metric-note">En o por debajo del umbral</div></div>
      <div class="metric"><span class="metric-label">Productos activos</span><strong class="metric-value">{{ activeCount }}</strong><div class="metric-note">Disponibles en storefront</div></div>
    </section>
    <section class="dashboard-grid">
      <div class="panel"><div class="panel-head"><h2>Stock que requiere atención</h2><a routerLink="/inventario">Ver inventario</a></div>
        @if (lowStock.length) { <div class="table-wrap bare"><table><thead><tr><th>Producto</th><th>Disponibles</th><th>Umbral</th><th></th></tr></thead><tbody>@for (product of lowStock; track product.id) { <tr><td class="table-primary">{{ product.nombre }}</td><td><span class="status status-low">{{ product.keysDisponibles }} keys</span></td><td>{{ product.umbralStockBajo }}</td><td><a class="button button-secondary button-small" [routerLink]="['/productos', product.id]">Ver</a></td></tr> }</tbody></table></div> }
        @else { <div class="panel-empty">No hay productos bajo el umbral de stock.</div> }
      </div>
      <div class="panel"><div class="panel-head"><h2>Más vendidos</h2><a routerLink="/ordenes">Ver órdenes</a></div>
        @if (summary.productosMasVendidos.length) { <ol class="best-sellers">@for (item of summary.productosMasVendidos; track item.productoId; let i = $index) { <li><span class="rank">{{ i + 1 }}</span><span class="seller-name">{{ item.nombre }}</span><strong>{{ item.unidades }} uds.</strong></li> }</ol> }
        @else { <div class="panel-empty">Aún no hay ventas en este periodo.</div> }
      </div>
    </section>
  }
`, styles: [`
  .page-actions .field{min-width:145px}.page-actions input{width:145px}.dashboard-grid{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(300px,.8fr);gap:14px;margin-top:18px}.panel-head a{color:var(--accent-dark);font-size:.83rem;text-decoration:none}.panel-head a:hover{text-decoration:underline}.panel-empty{padding:24px 16px;color:var(--muted);font-size:.9rem}.best-sellers{margin:0;padding:0;list-style:none}.best-sellers li{display:flex;align-items:center;gap:12px;padding:14px 16px;border-bottom:1px solid var(--line);font-size:.88rem}.best-sellers li:last-child{border-bottom:0}.best-sellers strong{margin-left:auto;color:var(--ink);font-size:.82rem}.rank{display:grid;width:25px;height:25px;place-items:center;border-radius:6px;background:var(--accent-soft);color:var(--accent-dark);font-size:.78rem;font-weight:700}.seller-name{color:var(--ink);font-weight:580}.table-wrap.bare{border:0;border-radius:0}.table-wrap.bare th,.table-wrap.bare td{padding-inline:16px}
  @media(max-width:900px){.dashboard-grid{grid-template-columns:1fr}}@media(max-width:620px){.page-actions{width:100%}.page-actions .field{flex:1;min-width:0}.page-actions input{width:100%}}
`] })
export class DashboardPage implements OnInit {
  private readonly service = inject(DashboardApi);
  private readonly cdr = inject(ChangeDetectorRef);
  protected state: 'loading' | 'ready' | 'error' = 'loading';
  protected summary: Summary | null = null;
  protected products: Product[] = [];
  protected error = '';
  protected from = new Date(Date.now() - 29 * 86400000).toISOString().slice(0, 10);
  protected to = new Date().toISOString().slice(0, 10);
  protected get activeCount(): number { return this.products.filter((product) => product.activo).length; }
  protected get lowStock(): Product[] { return this.products.filter((product) => product.keysDisponibles <= product.umbralStockBajo); }
  ngOnInit(): void { void this.load(); }
  protected async load(): Promise<void> {
    this.state = 'loading'; this.error = '';
    try { [this.summary, this.products] = await Promise.all([this.service.summary(this.from, this.to), this.service.products()]); this.state = 'ready'; }
    catch (error) { this.error = error instanceof ServiceError ? error.message : 'Inténtalo de nuevo.'; this.state = 'error'; }
    finally { this.cdr.markForCheck(); }
  }
  protected money(centavos: number): string { return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(centavos / 100); }
}
