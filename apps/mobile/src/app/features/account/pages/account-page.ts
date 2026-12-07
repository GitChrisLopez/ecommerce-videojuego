import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SessionActions } from '../../../core/session/session-actions';
import { SessionStore } from '../../../core/session/session-store';

@Component({
  selector: 'mobile-account-page',
  imports: [RouterLink],
  template: `
    <section class="account-page" aria-labelledby="account-title">
      <h1 id="account-title">Cuenta</h1>
      @if (session.currentUser(); as user) {
        <section class="profile" aria-label="Datos de cuenta">
          <h2>{{ user.nombre }}</h2>
          <p>{{ user.correo }}</p>
          @if (user.telefono) { <p>{{ user.telefono }}</p> }
          <span>Cliente</span>
        </section>
        <nav class="account-links" aria-label="Secciones de tu cuenta">
          <a routerLink="/biblioteca"><span>Biblioteca</span><small>Consulta o sincroniza tus keys</small><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7 4 6 6-6 6" /></svg></a>
          <a routerLink="/cuenta/pedidos"><span>Historial de compras</span><small>Revisa tus órdenes y pagos</small><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7 4 6 6-6 6" /></svg></a>
          <a routerLink="/carrito"><span>Carrito</span><small>Continúa con tu compra</small><svg viewBox="0 0 20 20" aria-hidden="true"><path d="m7 4 6 6-6 6" /></svg></a>
        </nav>
        <button type="button" class="logout-button" (click)="actions.logout()">Cerrar sesión</button>
      } @else {
        <p class="empty-note">Inicia sesión para consultar tu cuenta.</p>
        <a class="button button-primary" routerLink="/login">Iniciar sesión</a>
      }
    </section>
  `,
  styles: [`
    .account-page { display: grid; max-width: 42rem; align-content: start; gap: 1rem; margin: 0 auto; }
    h1 { margin: 0; font-size: clamp(1.8rem, 7vw, 2.35rem); letter-spacing: -.04em; }
    .profile { display: grid; justify-items: start; gap: .25rem; padding: 1rem; border: 1px solid var(--line); border-radius: .85rem; background: var(--surface); }
    .profile h2 { margin: 0; font-size: 1.1rem; }
    .profile p { margin: 0; color: var(--muted); font-size: .82rem; }
    .profile span { margin-top: .4rem; padding: .22rem .45rem; border-radius: .4rem; background: var(--accent-soft); color: var(--accent); font-size: .68rem; font-weight: 750; }
    .account-links { display: grid; border: 1px solid var(--line); border-radius: .85rem; overflow: hidden; background: var(--surface); }
    .account-links a { position: relative; display: grid; gap: .22rem; padding: .9rem 2.5rem .9rem .9rem; border-bottom: 1px solid var(--line); color: var(--ink); text-decoration: none; }
    .account-links a:last-child { border-bottom: 0; }
    .account-links a:hover { background: var(--surface-soft); }
    .account-links span { font-size: .88rem; font-weight: 750; }
    .account-links small { color: var(--muted); font-size: .75rem; }
    .account-links svg { position: absolute; top: 50%; right: .9rem; width: 1rem; height: 1rem; fill: none; stroke: var(--muted); stroke-linecap: round; stroke-linejoin: round; stroke-width: 1.7; transform: translateY(-50%); }
    .logout-button { justify-self: start; padding: .55rem .1rem; border: 0; background: transparent; color: var(--danger); font-size: .82rem; font-weight: 750; cursor: pointer; }
    .empty-note { margin: 0; color: var(--muted); }
  `],
})
export class AccountPage {
  protected readonly session = inject(SessionStore);
  protected readonly actions = inject(SessionActions);
}
