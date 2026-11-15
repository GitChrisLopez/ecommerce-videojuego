import { Routes } from '@angular/router';
import { NotFoundPage } from './shared/pages/not-found-page';
import { PlaceholderPage } from './shared/pages/placeholder-page';

export const routes: Routes = [
  { path: '', component: PlaceholderPage, data: { title: 'Juegos digitales', description: 'Encuentra tu próxima aventura y recibe tu key digital después de completar la compra.' } },
  { path: 'login', component: PlaceholderPage, data: { title: 'Iniciar sesión', description: 'Accede a tu cuenta para continuar con tu carrito.' } },
  { path: 'registro', component: PlaceholderPage, data: { title: 'Crear cuenta', description: 'Regístrate para guardar tu carrito y consultar tus compras.' } },
  { path: 'juegos/:id', component: PlaceholderPage, data: { title: 'Detalle del juego', description: 'Esta página tendrá un enlace propio para compartir el juego.' } },
  { path: 'carrito', component: PlaceholderPage, data: { title: 'Tu carrito', description: 'Revisa cantidades y subtotal antes de pagar.' } },
  { path: 'checkout', component: PlaceholderPage, data: { title: 'Finalizar compra', description: 'Confirma el pago simulado y recibe tus keys digitales.' } },
  { path: 'cuenta/pedidos', component: PlaceholderPage, data: { title: 'Tus pedidos', description: 'Consulta el estado de tus compras.' } },
  { path: 'cuenta/pedidos/:id', component: PlaceholderPage, data: { title: 'Detalle del pedido', description: 'Consulta los productos y keys asignadas a esta compra.' } },
  { path: '**', component: NotFoundPage },
];
