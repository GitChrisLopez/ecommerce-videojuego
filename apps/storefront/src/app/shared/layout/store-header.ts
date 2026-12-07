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
        <a class="brand" routerLink="/" aria-label="Videojuegos, inicio">
          <span class="brand-name">Videojuegos</span>
        </a>
        <button class="menu-toggle" type="button" (click)="menuOpen.update(value => !value)" [attr.aria-expanded]="menuOpen()" [attr.aria-label]="menuOpen() ? 'Cerrar menú' : 'Abrir menú'" aria-controls="site-navigation">
          <span class="menu-icon" [class.open]="menuOpen()" aria-hidden="true"><span></span><span></span><span></span></span>
        </button>
        <nav id="site-navigation" class="navigation" [class.navigation-open]="menuOpen()" aria-label="Navegación principal">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" (click)="menuOpen.set(false)">Catálogo</a>
          <a routerLink="/carrito" (click)="menuOpen.set(false)">Carrito</a>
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
    .site-header { position: sticky; top: 0; z-index: 5; background: #fff; border-bottom: 1px solid var(--line); }
    .header-inner { width: min(100% - 2rem, 76rem); min-height: 4.5rem; margin-inline: auto; display: flex; align-items: center; justify-content: space-between; gap: 1.5rem; }
    .brand { color: var(--ink); text-decoration: none; }
    .brand-name { font-size: 1rem; font-weight: 750; letter-spacing: -.02em; }
    .navigation { display: flex; align-items: center; gap: 1.6rem; }
    .navigation a { color: var(--muted-ink); font-size: .92rem; font-weight: 600; text-decoration: none; transition: color .18s ease; }
    .navigation a:hover, .navigation a.active { color: var(--accent); }
    .navigation .account-link { padding: .65rem 1rem; border: 1px solid var(--line-strong); border-radius: .7rem; color: var(--ink); }
    .navigation .account-link:hover { border-color: var(--accent); color: var(--accent); }
    .navigation button.account-link { background: #fff; font-weight: 600; cursor: pointer; }
    .greeting { color: var(--muted); font-size: .86rem; }
    .menu-toggle { display: none; border: 0; background: transparent; color: var(--ink); cursor: pointer; }
    .menu-icon { display: grid; width: 1.2rem; gap: .27rem; }
    .menu-icon span { display: block; height: 2px; border-radius: 2px; background: currentColor; transition: transform .18s ease, opacity .18s ease; }
    .menu-icon.open span:first-child { transform: translateY(.39rem) rotate(45deg); }
    .menu-icon.open span:nth-child(2) { opacity: 0; }
    .menu-icon.open span:last-child { transform: translateY(-.39rem) rotate(-45deg); }
    @media (max-width: 650px) {
      .header-inner { min-height: 4rem; flex-wrap: wrap; gap: 0; }
      .menu-toggle { display: block; padding: .7rem; }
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
