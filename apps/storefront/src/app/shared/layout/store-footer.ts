import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'store-footer',
  imports: [RouterLink],
  template: `
    <footer class="site-footer">
      <div class="footer-inner">
        <a class="footer-brand" routerLink="/">GAMESTORE</a>
        <p>Videojuegos digitales · Keys entregadas al completar tu compra.</p>
        <span>© {{ year }} Tienda Digital</span>
      </div>
    </footer>
  `,
  styles: [`
    :host { display: block; margin-top: auto; }
    .site-footer { background: #fff; border-top: 1px solid var(--line); }
    .footer-inner { width: min(100% - 2rem, 76rem); min-height: 5rem; margin-inline: auto; display: flex; align-items: center; justify-content: space-between; gap: 1rem; color: var(--muted); font-size: .82rem; }
    .footer-inner p { margin: 0; }
    .footer-brand { color: var(--ink); font-weight: 800; letter-spacing: .08em; text-decoration: none; }
    @media (max-width: 680px) { .footer-inner { padding: 1.2rem 0; flex-direction: column; align-items: flex-start; } }
  `],
})
export class StoreFooter {
  protected readonly year = new Date().getFullYear();
}
