import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { SessionStore } from '../../core/session/session-store';

@Component({
  selector: 'store-header',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <a class="skip-link" href="#contenido">Saltar al contenido</a>
    <header class="site-header">
      <div class="header-inner">
        <a class="brand" routerLink="/" aria-label="Tienda digital, inicio">
          <span class="brand-mark" aria-hidden="true">G</span>
          <span class="brand-name">GAME<span>STORE</span></span>
        </a>
        <button class="menu-toggle" type="button" (click)="menuOpen.update(value => !value)" [attr.aria-expanded]="menuOpen()" aria-controls="site-navigation">
          <span class="menu-icon" aria-hidden="true">{{ menuOpen() ? '×' : '☰' }}</span>
          <span class="visually-hidden">{{ menuOpen() ? 'Cerrar menú' : 'Abrir menú' }}</span>
        </button>
        <nav id="site-navigation" class="navigation" [class.navigation-open]="menuOpen()" aria-label="Navegación principal">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" (click)="menuOpen.set(false)">Catálogo</a>
          <a class="cart-link" routerLink="/carrito" (click)="menuOpen.set(false)"><span aria-hidden="true">▱</span> Carrito</a>
          @if (session.currentUser(); as user) {
            <a routerLink="/cuenta/pedidos" routerLinkActive="active" (click)="menuOpen.set(false)">Mis pedidos</a>
            <span class="greeting">Hola, {{ user.nombre }}</span>
            <button class="account-link" type="button" (click)="logout()">Salir</button>
          } @else {
            <a class="account-link" routerLink="/login" (click)="menuOpen.set(false)">Entrar</a>
          }
        </nav>
      </div>
    </header>
  `,
  styles: [`
    :host { display: block; }
    .skip-link { position: absolute; left: -9999px; top: 0; z-index: 10; padding: .75rem 1rem; background: var(--ink); color: white; }
    .skip-link:focus { left: 1rem; }
    .site-header { position: sticky; top: 0; z-index: 5; background: rgba(255,255,255,.94); border-bottom: 1px solid var(--line); backdrop-filter: blur(14px); }
    .header-inner { width: min(100% - 2rem, 76rem); min-height: 4.5rem; margin-inline: auto; display: flex; align-items: center; justify-content: space-between; gap: 1.5rem; }
    .brand { display: inline-flex; align-items: center; gap: .65rem; color: var(--ink); text-decoration: none; }
    .brand-mark { display: grid; width: 2.2rem; aspect-ratio: 1; place-items: center; border-radius: .7rem; background: var(--accent); color: white; font-weight: 800; }
    .brand-name { font-size: .93rem; font-weight: 800; letter-spacing: .1em; }
    .brand-name span { margin-left: .25em; color: var(--accent); }
    .navigation { display: flex; align-items: center; gap: 1.6rem; }
    .navigation a { color: var(--muted-ink); font-size: .92rem; font-weight: 600; text-decoration: none; transition: color .18s ease; }
    .navigation a:hover, .navigation a.active { color: var(--accent); }
    .navigation .account-link { padding: .65rem 1rem; border: 1px solid var(--line-strong); border-radius: .7rem; color: var(--ink); }
    .navigation .account-link:hover { border-color: var(--accent); color: var(--accent); }
    .navigation button.account-link { background: #fff; font-weight: 600; cursor: pointer; }
    .greeting { color: var(--muted); font-size: .86rem; }
    .cart-link { display: inline-flex; align-items: center; gap: .4rem; }
    .cart-link span { font-size: 1.3rem; }
    .menu-toggle { display: none; border: 0; background: transparent; color: var(--ink); font-size: 1.35rem; }
    @media (max-width: 650px) {
      .header-inner { min-height: 4rem; flex-wrap: wrap; gap: 0; }
      .menu-toggle { display: block; padding: .6rem; }
      .navigation { display: none; width: 100%; padding: .25rem 0 1rem; flex-direction: column; align-items: stretch; gap: 0; }
      .navigation-open { display: flex; }
      .navigation a { padding: .8rem .25rem; }
      .navigation .account-link { text-align: center; margin-top: .4rem; }
    }
  `],
})
export class StoreHeader {
  protected readonly session = inject(SessionStore);
  private readonly router = inject(Router);
  protected readonly menuOpen = signal(false);

  protected logout(): void {
    this.session.end();
    this.menuOpen.set(false);
    void this.router.navigateByUrl('/');
  }
}
