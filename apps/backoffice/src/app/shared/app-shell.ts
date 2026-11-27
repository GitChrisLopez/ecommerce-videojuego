import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { SessionStore } from '../core/session/session-store';

@Component({
  selector: 'admin-shell', standalone: true, imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="admin-layout">
      <aside class="sidebar" [class.sidebar-open]="menuOpen()">
        <a class="brand" routerLink="/" (click)="menuOpen.set(false)">
          <span class="brand-mark">P</span><span>PIXEL <small>OPERACIONES</small></span>
        </a>
        <p class="nav-label">TIENDA</p>
        <nav aria-label="Navegación principal">
          <a routerLink="/" [routerLinkActiveOptions]="{exact:true}" routerLinkActive="nav-active" (click)="menuOpen.set(false)">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13h6V4H4zm10 7h6v-9h-6zm0-12h6V4h-6zM4 20h6v-3H4z"/></svg><span>Resumen</span>
          </a>
          <a routerLink="/productos" routerLinkActive="nav-active" (click)="menuOpen.set(false)">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5h16v13H4zM8 5.5v13m8-13v13M4 10h4m8 0h4m-12 4h4m4 0h4"/></svg><span>Productos</span>
          </a>
          <a routerLink="/categorias" routerLinkActive="nav-active" (click)="menuOpen.set(false)">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5h7v7H4zm9 0h7v7h-7zM4 14h7v5H4zm9 0h7v5h-7z"/></svg><span>Categorías</span>
          </a>
          <a routerLink="/generos" routerLinkActive="nav-active" (click)="menuOpen.set(false)">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5h12v14H6zM9 9h6m-6 3h6m-6 3h3"/></svg><span>Géneros</span>
          </a>
          <a routerLink="/inventario" routerLinkActive="nav-active" (click)="menuOpen.set(false)">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16l-1 13H5L4 7zm4 0V5a4 4 0 0 1 8 0v2m-4 4v5m-2.5-2.5h5"/></svg><span>Inventario</span>
          </a>
          <a routerLink="/ordenes" routerLinkActive="nav-active" (click)="menuOpen.set(false)">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h12v16H6zM9 8h6m-6 4h6m-6 4h4"/></svg><span>Órdenes</span>
          </a>
        </nav>
        <div class="sidebar-bottom"><span class="connection-dot"></span>Servicio de tienda</div>
      </aside>
      @if (menuOpen()) { <button class="sidebar-scrim" aria-label="Cerrar navegación" (click)="menuOpen.set(false)"></button> }
      <div class="workspace">
        <header class="topbar">
          <button class="menu-toggle" type="button" (click)="menuOpen.update(value => !value)" [attr.aria-expanded]="menuOpen()" aria-label="Abrir navegación">
            <span></span><span></span><span></span>
          </button>
          <div class="topbar-context"><span class="context-dot"></span>Administración <span class="context-separator">/</span> <strong>Videojuegos</strong></div>
          <div class="user-tools">
            <div class="user-details"><span>{{ session.user?.nombre }}</span><small>Administrador</small></div>
            <button class="logout-button" type="button" (click)="logout()">Cerrar sesión</button>
          </div>
        </header>
        <main class="page-content" id="contenido"><router-outlet /></main>
        <footer class="workspace-footer"><span>Pixel Store</span><span>Catálogo digital · Operaciones</span></footer>
      </div>
    </div>
  `,
  styles: [`
    :host{display:block;min-height:100vh}.admin-layout{min-height:100vh}.sidebar{position:fixed;inset:0 auto 0 0;z-index:20;display:flex;width:238px;flex-direction:column;padding:24px 15px 14px;background:var(--nav);color:#fff}.brand{display:flex;align-items:center;gap:11px;padding:0 10px;color:#fff;font-size:.9rem;font-weight:780;letter-spacing:.08em;text-decoration:none}.brand small{display:block;margin-top:4px;color:var(--nav-muted);font-size:.64rem;font-weight:650;letter-spacing:.13em}.brand-mark{display:grid;width:35px;height:35px;place-items:center;border:1px solid rgb(255 255 255 / 20%);border-radius:8px;background:#373c57;color:#fff;font-size:.95rem}.nav-label{margin:37px 11px 9px;color:#8790a5;font-size:.68rem;font-weight:720;letter-spacing:.12em}.sidebar nav{display:grid;gap:4px}.sidebar nav a{display:flex;min-height:43px;align-items:center;gap:12px;padding:0 11px;border-radius:7px;color:var(--nav-muted);font-size:.9rem;font-weight:570;text-decoration:none;transition:background .15s ease,color .15s ease}.sidebar nav a:hover{background:rgb(255 255 255 / 7%);color:#fff}.sidebar nav a.nav-active{background:#393f5c;color:#fff}.sidebar nav svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}.sidebar nav a:first-child svg{fill:currentColor;stroke:none}.sidebar-bottom{display:flex;align-items:center;gap:8px;margin-top:auto;padding:13px 10px;border-top:1px solid rgb(255 255 255 / 12%);color:#c3c9d6;font-size:.78rem}.connection-dot,.context-dot{width:7px;height:7px;border-radius:50%;background:#56bd91}.workspace{min-height:100vh;margin-left:238px;display:flex;flex-direction:column}.topbar{position:sticky;top:0;z-index:10;display:flex;min-height:62px;align-items:center;justify-content:space-between;gap:18px;padding:0 30px;border-bottom:1px solid var(--line);background:rgb(255 255 255 / 96%)}.topbar-context{display:flex;align-items:center;gap:9px;color:var(--muted);font-size:.85rem}.topbar-context strong{color:var(--ink);font-weight:650}.context-dot{width:6px;height:6px}.context-separator{color:#c3c8d1}.user-tools{display:flex;align-items:center;gap:17px}.user-details{text-align:right}.user-details span,.user-details small{display:block}.user-details span{font-size:.83rem;font-weight:650}.user-details small{margin-top:3px;color:var(--muted);font-size:.73rem}.logout-button{padding:7px 10px;border:1px solid var(--line);border-radius:6px;background:#fff;color:var(--muted-ink);font-size:.82rem}.logout-button:hover{border-color:var(--line-strong);background:#f8f9fb}.page-content{width:min(100%,1440px);flex:1;margin:0 auto;padding:28px 30px 38px}.workspace-footer{display:flex;justify-content:space-between;padding:13px 30px;border-top:1px solid var(--line);color:var(--muted);font-size:.75rem}.menu-toggle{display:none}.sidebar-scrim{display:none}
    @media(max-width:900px){.sidebar{transform:translateX(-100%);transition:transform .18s ease}.sidebar.sidebar-open{transform:translateX(0)}.sidebar-scrim{position:fixed;inset:0;z-index:15;display:block;border:0;background:rgb(15 20 33 / 38%)}.workspace{margin-left:0}.menu-toggle{display:flex;width:35px;height:35px;flex-direction:column;justify-content:center;gap:4px;border:1px solid var(--line);border-radius:6px;background:#fff;padding:8px}.menu-toggle span{height:1.5px;background:#465063}.topbar{justify-content:flex-start;padding:0 18px}.topbar-context{flex:1}.user-tools{gap:9px}.page-content{padding:22px 18px 30px}.workspace-footer{padding-inline:18px}}
    @media(max-width:520px){.topbar{min-height:56px;gap:11px}.topbar-context{font-size:.76rem}.user-details{display:none}.logout-button{font-size:.76rem;padding:7px}.page-content{padding:19px 13px 26px}.workspace-footer{padding-inline:13px;font-size:.7rem}}
  `],
})
export class AppShell {
  protected readonly session = inject(SessionStore);
  protected readonly menuOpen = signal(false);
  private readonly router = inject(Router);
  protected logout(): void { this.session.end(); void this.router.navigateByUrl('/login'); }
}
