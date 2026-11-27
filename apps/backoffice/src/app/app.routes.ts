import { Routes } from '@angular/router';
import { adminChildGuard, adminGuard } from './core/session/admin.guard';
import { dirtyGuard } from './core/session/dirty.guard';
import { LoginPage } from './features/auth/login-page';
import { DashboardPage } from './features/dashboard/dashboard-page';
import { ProductListPage } from './features/products/product-list-page';
import { ProductDetailPage } from './features/products/product-detail-page';
import { ProductFormPage } from './features/products/product-form-page';
import { TaxonomyPage } from './features/taxonomy/taxonomy-page';
import { InventoryPage } from './features/inventory/inventory-page';
import { OrdersPage } from './features/orders/orders-page';
import { OrderDetailPage } from './features/orders/order-detail-page';
import { NotFoundPage } from './shared/not-found-page';
import { AppShell } from './shared/app-shell';

export const routes: Routes = [
  { path: 'login', component: LoginPage },
  { path: '', component: AppShell, canActivate: [adminGuard], canActivateChild: [adminChildGuard], children: [
    { path: '', component: DashboardPage },
    { path: 'productos', component: ProductListPage },
    { path: 'productos/nuevo', component: ProductFormPage, canDeactivate: [dirtyGuard] },
    { path: 'productos/:id/editar', component: ProductFormPage, canDeactivate: [dirtyGuard] },
    { path: 'productos/:id', component: ProductDetailPage },
    { path: 'categorias', component: TaxonomyPage, data: { kind: 'categories' }, canDeactivate: [dirtyGuard] },
    { path: 'generos', component: TaxonomyPage, data: { kind: 'genres' }, canDeactivate: [dirtyGuard] },
    { path: 'inventario', component: InventoryPage, canDeactivate: [dirtyGuard] },
    { path: 'ordenes', component: OrdersPage },
    { path: 'ordenes/:id', component: OrderDetailPage },
  ] },
  { path: '**', component: NotFoundPage },
];
