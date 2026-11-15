import { Routes } from '@angular/router';
import { NotFoundPage } from './shared/pages/not-found-page';
import { PlaceholderPage } from './shared/pages/placeholder-page';
import { authGuard } from './core/session/auth.guard';
import { LoginPage } from './features/auth/pages/login-page';
import { RegisterPage } from './features/auth/pages/register-page';

export const routes: Routes = [
  { path: '', component: PlaceholderPage, data: { title: 'Juegos digitales', description: 'Encuentra tu próxima aventura y recibe tu key digital después de completar la compra.' } },
  { path: 'login', component: LoginPage },
  { path: 'registro', component: RegisterPage },
  { path: 'juegos/:id', component: PlaceholderPage, data: { title: 'Detalle del juego', description: 'Esta página tendrá un enlace propio para compartir el juego.' } },
  { path: 'carrito', component: PlaceholderPage, canActivate: [authGuard], data: { title: 'Tu carrito', description: 'Revisa cantidades y subtotal antes de pagar.' } },
  { path: 'checkout', component: PlaceholderPage, canActivate: [authGuard], data: { title: 'Finalizar compra', description: 'Confirma el pago simulado y recibe tus keys digitales.' } },
  { path: 'cuenta/pedidos', component: PlaceholderPage, canActivate: [authGuard], data: { title: 'Tus pedidos', description: 'Consulta el estado de tus compras.' } },
  { path: 'cuenta/pedidos/:id', component: PlaceholderPage, canActivate: [authGuard], data: { title: 'Detalle del pedido', description: 'Consulta los productos y keys asignadas a esta compra.' } },
  { path: '**', component: NotFoundPage },
];
