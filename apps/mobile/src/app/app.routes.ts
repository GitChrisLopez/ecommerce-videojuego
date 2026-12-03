import { Routes } from '@angular/router';
import { homeRedirectGuard } from './core/session/home-redirect.guard';
import { authGuard } from './core/session/auth.guard';
import { guestGuard } from './core/session/guest-guard';

export const routes: Routes = [
  { path: '', pathMatch: 'full', canActivate: [homeRedirectGuard], loadComponent: () => import('./shared/pages/home-redirect-page').then((page) => page.HomeRedirectPage) },
  { path: 'tienda', loadComponent: () => import('./features/catalog/pages/catalog-page').then((page) => page.CatalogPage) },
  { path: 'juegos/:id', loadComponent: () => import('./features/detail/pages/product-detail-page').then((page) => page.ProductDetailPage) },
  { path: 'biblioteca', loadComponent: () => import('./features/library/pages/library-page').then((page) => page.LibraryPage) },
  { path: 'login', canActivate: [guestGuard], loadComponent: () => import('./features/auth/pages/login-page').then((page) => page.LoginPage) },
  { path: 'registro', canActivate: [guestGuard], loadComponent: () => import('./features/auth/pages/register-page').then((page) => page.RegisterPage) },
  { path: 'carrito', canActivate: [authGuard], loadComponent: () => import('./features/cart/pages/cart-page').then((page) => page.CartPage) },
  { path: 'checkout', canActivate: [authGuard], loadComponent: () => import('./features/checkout/pages/checkout-page').then((page) => page.CheckoutPage) },
  { path: 'cuenta', canActivate: [authGuard], loadComponent: () => import('./features/account/pages/account-page').then((page) => page.AccountPage) },
  { path: 'cuenta/pedidos', canActivate: [authGuard], loadComponent: () => import('./features/orders/pages/order-history-page').then((page) => page.OrderHistoryPage) },
  { path: 'cuenta/pedidos/:id', canActivate: [authGuard], loadComponent: () => import('./features/orders/pages/order-detail-page').then((page) => page.OrderDetailPage) },
  { path: 'no-encontrado', loadComponent: () => import('./shared/pages/not-found-page').then((page) => page.NotFoundPage) },
  { path: '**', loadComponent: () => import('./shared/pages/not-found-page').then((page) => page.NotFoundPage) },
];
